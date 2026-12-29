# Zention API contract, version 1

Drafted 2026-12-29. Decisions D1 to D5 accepted by the owner the same day (section 9); D1 changed later that day to short-lived tokens. Built in the API so far: sections 1 to 3, without the ticket for live text and without erasing workspaces after 30 days; and 4.1, without its limits on size and clock.

This is the only thing the frontend and the API share. It says what is sent and what comes back, never how either side is built. When the API exists, it publishes the same endpoints as an OpenAPI file with each release, and the frontend generates its client from that file. `sync-cases.json` beside this file holds worked examples of the sync rules, which both projects run in their own tests.

## 1. General rules

- Addresses start with `/v1`. Bodies are JSON. Dates are ISO 8601 in UTC. Ids are strings, and the frontend never reads meaning into them.
- Every response carries `Cache-Control: private, no-store`, so no shared cache can hand one person's data to another.
- Every response carries `X-Server-Time` (milliseconds). Devices use it to correct their clock (4.3).
- Every request carries `X-Zention-Contract: 1`.

**Errors** always have this shape. The frontend acts on `code`; `message` is for people and may change.

```json
{ "error": { "code": "not_a_member", "message": "You are not a member of this workspace." } }
```

| Status | Code | What the device does |
|---|---|---|
| 400 | `invalid_request` | a bug: report it, do not retry |
| 401 | `token_expired` | renew once and repeat the request; see 2 |
| 401 | `signed_out` | ask to sign in. **Never delete unsent changes** |
| 403 | `not_allowed` | show it |
| 403 | `not_a_member` | stop syncing that workspace; see 3 |
| 404 | `not_found` | show it |
| 409 | `conflict` | show it, for example someone who is already a member |
| 413 | `too_large` | send smaller batches |
| 426 | `app_too_old` | update the app. Unsent changes stay on the device |
| 429 | `too_many_requests` | wait for `Retry-After` seconds |
| 5xx, or no answer | | count as offline: keep everything, retry with growing pauses |

A workspace you do not belong to answers `not_a_member` whether or not it exists, so ids cannot be probed.

**Changing the contract:** adding a field or endpoint is allowed at any time, and both sides ignore what they do not know. Anything else needs `/v2`. The API keeps the previous version running for at least 90 days, because an offline device may return with an old app.

## 2. Signing in

**Google is the only way to sign in (D4). Each device stays signed in on its own, with two tokens (D1).** Signing in on one device never signs out another.

| Token | Lives | What it is for |
|---|---|---|
| Access token, a JWT | 10 minutes | sent with every request. It holds only the person's id, the session's id and when it ends. Roles are looked up on the server, so a changed role counts at once |
| Refresh token, a long random text | 90 days, starting again at each use | gets a new pair. The API stores only its hash |

**Renewing.** When a request answers `token_expired`, the device calls `/v1/auth/refresh` once and repeats the request. One tab does this at a time. No answer from the server counts as offline, never as signed out.

**A refresh token is replaced each time it is used.** The replaced one keeps working until its successor is first used, so an answer lost on the way signs nobody out. If it is used after that, it was probably copied: that session ends, and the other devices stay signed in.

**Where the tokens are kept:**

- **Web:** both in cookies the page's scripts cannot read (`HttpOnly`, `Secure`, `SameSite=Lax`), never in an answer's body. `zention_access` is sent to `/api`, `zention_refresh` only to `/api/v1/auth`. Netlify forwards `/api/*` on the app's own address to the API, so browsers do not treat them as third-party cookies.
- **Mobile app, when there is one:** the tokens come in the answer's body, are kept in the phone's secure storage, and the access token is sent as `Authorization: Bearer`. Built only when the mobile app is started.
- Requests signed in by cookie that change anything must have an `Origin` that is the app's own address.

**Sessions.** One session is one signed-in device. People can see their sessions and end any of them. An ended session cannot renew or get a ticket (5), so it stops within 10 minutes, and its live connections close within a minute. Its unsent changes stay on that device.

| Endpoint | Body | Answer |
|---|---|---|
| `POST /v1/auth/google` | `idToken` | 200 `{ user }`; starts a session. The first time, it also creates the account |
| `POST /v1/auth/refresh` | | 204, with new cookies |
| `POST /v1/auth/sign-out` | | 204; ends this session |
| `GET /v1/me` | | 200 `{ user, workspaces: [{ workspace, role }] }` |
| `GET /v1/me/sessions` | | 200 `{ sessions: [{ id, device, createdAt, lastUsedAt, current }] }` |
| `DELETE /v1/me/sessions/{id}` | | 204; ends that session |
| `DELETE /v1/me/sessions` | | 204; ends all sessions except this one |
| `POST /v1/auth/socket-ticket` | | 200 `{ ticket, expiresAt }`, for live text (5) |

`device` is a name such as "Chrome on Windows". `lastUsedAt` is the last renewal, so it can be about 10 minutes behind.

`user` is `{ id, email, name }`.

- The API accepts a Google token only if it was issued for Zention and Google says the email is confirmed.
- An account belongs to the Google account id, not to the email, which can change.
- Sign-in is limited per IP address.

Passwords can be added later without breaking this contract. They need an email service, for confirming addresses and resetting passwords.

## 3. Workspaces, members and invitations

`workspace` is `{ id, name, icon, iconColor }`. `role` is `OWNER`, `ADMIN` or `MEMBER`.

| Endpoint | Who | Notes |
|---|---|---|
| `POST /v1/workspaces` | anyone signed in | name, icon, iconColor; 201 `{ workspace }`. The creator becomes `OWNER` |
| `PATCH /v1/workspaces/{ws}` | owner, admin | name, icon, iconColor; answers `{ workspace }` |
| `DELETE /v1/workspaces/{ws}` | owner | body `{ name }` must match, otherwise `conflict`; 204. Recoverable for 30 days |
| `GET /v1/me/deleted-workspaces` | you | the ones you own and can still bring back: `[{ workspace, deletedAt, restoreUntil }]` |
| `POST /v1/workspaces/{ws}/restore` | owner | 200 `{ workspace }`. After 30 days: `not_found` |
| `GET /v1/workspaces/{ws}/members` | members | `[{ id, user, role, joinedAt }]` |
| `PATCH /v1/workspaces/{ws}/members/{id}` | owner, admin | `{ role }`; answers with the member |
| `DELETE /v1/workspaces/{ws}/members/{id}` | owner, admin, or yourself to leave | 204 |
| `GET /v1/workspaces/{ws}/invitations` | owner, admin | open ones |
| `POST /v1/workspaces/{ws}/invitations` | members | `{ email, role }`; 201 with the invitation |
| `DELETE /v1/workspaces/{ws}/invitations/{id}` | inviter, owner, admin | withdraws it; 204 |
| `GET /v1/me/invitations` | you | open ones sent to your address, each with its `workspace` |
| `POST /v1/me/invitations/{id}/accept` | the invited person | 200 `{ workspace, role }` |
| `POST /v1/me/invitations/{id}/decline` | the invited person | 204 |

An invitation is `{ id, email, role, invitedBy, expiresAt }`, where `invitedBy` is a `user`.

- **A deleted workspace** answers `not_a_member` to everyone until it is restored. Nothing in it is erased before the 30 days are over.
- Nobody can give, invite to, change or remove a role higher than their own.
- A workspace always keeps at least one owner.
- An invited person is **not** a member, and is not listed as one, until they accept.
- An invitation can be accepted only by someone signed in to Google with the invited email. So it needs no secret token, and a forwarded link is useless to anyone else.
- Invitations end after 7 days. No email is sent: the inviter shares a link, or the person sees the invitation when they sign in.
- **`GUEST` is left out (D5)** until single pages can be shared. Everyone in a workspace sees all of it, so a guest would see everything.

**When you leave or are removed**, the device gets `not_a_member`. It deletes that workspace's data. If some changes were never sent, it first offers to save them as a file.

## 4. Syncing rows

A **row** is a small record: a note's title, a page's place in the tree, a table cell. Page text is separate (5). Rows live in named **collections** inside a workspace, such as `notes.items`.

**The API stores any collection without knowing what it means (D2).** A new frontend module then needs no API change. The API gives special treatment only to collections it must understand, starting with `pages.items` (4.5). The cost: it does not check the fields of other collections, so modules must tolerate odd values from other members.

### 4.1 Sending changes

`POST /v1/workspaces/{ws}/sync/push`

```json
{ "ops": [
  { "opId": "6f1c…", "collection": "notes.items", "key": "0b9e…", "at": "0mjr3k2a1-0000-4f1d2c3b",
    "fields": { "title": "Plan the garden" } }
] }
```

```json
{ "results": [
  { "opId": "6f1c…", "status": "ok" },
  { "opId": "77aa…", "status": "refused", "code": "would_loop", "row": { "id": "…", "parentId": null, "_at": { "parentId": "…" } } }
] }
```

- Ops are applied in the order sent. One refused op does not stop the others. If the request itself fails, nothing in it was applied.
- Sending an op again is always safe and answers `ok`.
- After `ok`, the device removes the op from its queue.
- After `refused`, it removes the op, **replaces** its copy of the row with `row` (`null` means there is none), then applies the ops for that row still in its queue. It tells the person what was not saved.
- `clock_ahead` is different: the op stays and is stamped again (4.3).

| Refusal | Why |
|---|---|
| `clock_ahead` | the stamp is more than 5 minutes ahead of the server |
| `gone` | the row was permanently deleted |
| `would_loop` | the page would end up inside itself |
| `invalid` | a name or value breaks the limits below, or a rule of a known collection |

**Limits:** 200 ops and 1 MB per request; 64 KB per op. Collection names look like `module.name` in lowercase letters, digits and hyphens, up to 64 characters. Field names are letters and digits, start with a letter, up to 64 characters. `id`, `constructor`, `prototype` and names starting with `_` are reserved: they are ignored and the other fields are applied. `key` is a UUID made by the device. A field is emptied with `null`.

### 4.2 Receiving changes

`POST /v1/workspaces/{ws}/sync/pull`

```json
{ "cursors": { "notes.items": "1841", "pages.items": null } }
```

```json
{ "collections": {
  "notes.items": { "rows": [ { "id": "0b9e…", "title": "Plan the garden", "_at": { "title": "0mjr3k2a1-0000-4f1d2c3b" } } ], "next": "1902", "more": false },
  "pages.items": { "rows": [], "next": "0", "more": false }
} }
```

- One request covers every collection. `null` means from the start. The device stores `next` together with the rows in one step, and asks again while `more` is true.
- A row arrives whole, as it is now, not as a history. Up to 500 rows per collection.
- The cursor is a text the device only stores. **The API must hand out positions in the order changes become visible.** If two changes are saved at once and the later position appears first, a device skips the other one for good. Locking the workspace's counter during the save is enough.
- A permanently deleted row arrives as `{ "id": "…", "_gone": true }`. The device drops the row, its text and its unsent changes.

### 4.3 The conflict rule

**Every field remembers the stamp of its last edit, and the higher stamp wins.** Stamps are compared as plain text. Equal stamps change nothing. So order and repeats do not matter.

A stamp is `time-count-device`:

| Part | Form |
|---|---|
| time | milliseconds since 1970 in base 36, padded with zeros to 9 characters |
| count | base 36, padded to 4 characters; raised when the time has not moved on |
| device | 8 lowercase hex characters, random for each open tab |

Two rules keep wrong clocks from doing harm:

1. **A new stamp is always higher than any stamp the device has seen.** So an edit made to something you can see always beats it, even with a slow clock.
2. **Nothing may be stamped far in the future.** Devices correct their time using `X-Server-Time`. If an op is still refused as `clock_ahead`, the device gives its waiting ops new stamps, in the same order, updates its own rows to match, and sends again.

What remains: if two people edit the same field while both are offline, and one clock is wrong by minutes, the wrong one may win. The other value is lost. This does not apply to page text.

### 4.4 Deleting

- **Trash** is an ordinary field (`deleted: true`), so an edit made elsewhere is kept and the row can be restored.
- **Permanent delete** needs a connection: `POST /v1/workspaces/{ws}/purge` with `{ "collection", "keys" }`, up to 200 keys, answers 204. It works only on rows in the trash. Fields, page text and files are erased; only the id stays, so an old device cannot bring the row back.

### 4.5 Collections the API understands

**`pages.items`** (needed in milestone 3; the API can add it later without changing the rest):

| Field | Value |
|---|---|
| `title` | text, up to 500 characters |
| `icon` | text or null |
| `cover` | file id or null |
| `parentId` | page id or null |
| `order` | text that sorts pages among their siblings; moving one page changes one row |
| `deleted` | true or false |

- A `parentId` that is not known yet is accepted, since pages made offline can arrive in any order. The app shows such a page at the top level.
- A move that would put a page inside itself is refused, including when two moves from two devices only cause it together.

## 5. Page text

Text is a Yjs document, synced with Hocuspocus over a WebSocket at `/v1/text`. Edits from several people merge.

- **Address:** the device connects to the API's own address, not through Netlify, whose documentation does not mention WebSockets. The cookie does not travel there, so the device first gets a ticket (2). A ticket lasts 5 minutes and can be used for every document until then. Reconnecting uses a new one.
- **Document name:** `{workspace}/{collection}/{key}`. The row must exist first; otherwise the answer is `unknown_row`, and the device sends its rows and tries again. This happens when a page is made offline.
- **Access** is checked for each document when it opens. When someone is removed from a workspace, their open documents close within a minute.
- **Content:** Plate's data in the shared `content` of type `Y.XmlText`. The API stores it without interpreting it. MCP, search and public pages will need to read it; that comes with those features.
- **Limit:** 5 MB per document.
- **Safety:** the device keeps text marked as unsent until the server confirms it **has stored it**, not only received it.

**Hearing about new rows.** The same connection offers `{workspace}/_changes`, a document with no content. The API sends the message `changed` on it when rows change, and the device pulls. It also pulls on start, on reconnect and once a minute. This replaces asking every 3 seconds, which would keep a free server and database awake.

## 6. Hosting limits this must live with

- Netlify stops waiting for a forwarded request after **26 seconds**. Render's free servers sleep after 15 minutes and take **about a minute** to wake. So the first request after a quiet period can fail. The app counts that as offline and retries, which is fine for notes.
- **Sign-in has no offline fallback.** The sign-in screen must say "Starting the server" and retry. This wait is accepted until launch (D3).
- Render's free servers block the usual ports for sending email. If email is added later, use a service with a web API.

## 7. Later additions, not in version 1

Files (upload directly to storage with a short-lived link), publishing a page, search, MCP with its own sign-in, AI, tokens for a mobile app (2). All of them only add to this contract.

## 8. What changes in the frontend

The frontend works today against `tools/sync-server`, which is simpler than this. To follow the contract it needs: workspaces in every address and in local storage, one pull for all collections, a result per op, the clock rules of 4.3, permanent deletes, tickets and `_changes`, renewing the tokens, and a settings screen for sessions. The stand-in server gets the same endpoints, so the tests keep working without the API. The row format, stamps and merge rule stay as they are.

## 9. Decisions (accepted by the owner 2026-12-29)

| | Decision |
|---|---|
| D1 | Short-lived JWT access tokens, with a refresh token for each device. On the web both are in secure cookies, through Netlify. People can see and end their sessions. The owner chose this strategy; the lifetimes and details in section 2 are proposed |
| D2 | The API may store collections it does not understand |
| D3 | A wait of about a minute for the first sign-in after a quiet period is fine until launch. Decide on a paid server then |
| D4 | Google sign-in only at first |
| D5 | Every member sees the whole workspace. Private notes go in a second workspace |

## 10. Tested, and not yet verified

**Tested 2026-12-29** with a throwaway Netlify site and a free Render server, in Chrome on Windows, in Chrome on the owner's Android phone, and with a script:

- Netlify passes cookies both ways and keeps every setting, including two cookies in one answer.
- The browser remembers the person after the page is opened again, and page scripts cannot read the sign-in cookie.
- With `no-store`, no answer was reused, and two people never got each other's.
- A WebSocket straight to Render works with a ticket.
- A 35-second request ended after 28 seconds with status 504. The device must treat that as offline.
- Inside another site's frame, such as Netlify's deploy preview, sign-in does not work. That is intended.

**Not verified:**

- Cookies limited to `/api` and `/api/v1/auth` through Netlify. The test used cookies for the whole site.
- WebSockets and messages without content (`_changes`) on Render over long periods.
- That Hocuspocus can report "stored" and not only "received". Its client reports received; the API may need to send its own message.

Sources, read 2026-12-29: [Netlify rewrites and proxies](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/), [Render free instances](https://render.com/docs/free).
