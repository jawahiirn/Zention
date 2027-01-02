# Left out

What we skipped on purpose, what does not work yet, and what nobody has checked.

## Does not work yet in the live app

| What | Comes with |
|---|---|
| Sign-in, and the same notes on every device | milestone 2 |
| Backup. **Clearing the browser's data deletes the notes** | "A copy you hold" in [next.md](next.md), then syncing |
| Deleting a page for good. The trash only puts pages back | the owner's go-ahead, and the API |
| The trash, pages inside pages, favourites, covers, search and the Ideas page. All are built, in `main` | the next publish on Netlify |
| Images, your own pictures as covers | the owner's decision. Pictures need file storage |
| Lists, to-dos, code, tables and the "/" menu in the editor | milestone 3 |
| Public sharing. Links from the old app no longer show their notes | the owner's decision, the API, and moving old data |
| Notes from the old app | moving old data |

## Sync: not yet in the live app

- Our own backup of the database. **The owner has to say where it goes**: a copy on this computer, or an online store.
- Turning sync on: the two settings `VITE_API_URL` and `VITE_TEXT_URL`, after the backup and the offline tests.
- The whole set of offline tests has not run against the real API.

**Proposed for [the contract](api/contract.md), for the owner to agree. Both are built:** a device sends `{ "type": "store", "id" }` on a page's live connection and is answered `{ "type": "stored", "id" }` once the text is in the database. A connection closed because access ended says `access_lost`.

What the app does not do yet:
- When someone is removed from a workspace, it stops syncing and shows a problem. It does not delete the data or offer it as a file.
- It uses the first workspace a person owns. There is no way to switch.
- Notes written before sign-in go to the first account that signs in on that device. The old storage is kept.

## New screens and the copy: not checked

- Nothing of the new screens has been looked at on a real phone, or signed in on the live site. Google sign-in was not tried on the new login screen.
- A copy brings back notes that are gone from the device, not ones in the trash, nor words deleted from a note that still exists. When nothing is missing it offers no button, even if a page lost only its text.

## Ideas and pages: not checked, and not built

- Nothing has been tried on a real phone, signed in against the real API, or with a screen reader.
- The drawings also show a "Continue writing" card and a star button on the phone. Not built.
- Pages live in `notes.items`, with the fields `parentId`, `favourite` and `cover`. [The contract](api/contract.md) calls pages `pages.items`: the API refuses loops only there, and there `cover` is a file id, not the name of a drawn scene. To settle before the API handles pages.

## Where the app differs from the drawings (2027-01-01)

Compared by screenshot, in Chrome at phone and desktop size. Not tried on a real phone, and the signed-in screens (account, devices, "You") not with a real sign-in.

- The editor is not done: highlights, to-do lists, the "/" menu. "Heading, Quote, Idea" still stand above the text.
- No "Share" until public sharing is built, and no "Edited …" in search: a page does not keep that.
- On a phone, search covers the whole screen, without the app's name above it or the bottom bar under it.
- Before the first page, a signed-out wide screen hides Trash, Settings and Account, as drawn. So a copy cannot be opened there until a page exists.
- The settings screen on a phone is not tinted as drawn, and the phone list says "Saved on this device only", not "On this device only".
- The first-run screen offers "A page with headings", not "with to-dos", and Settings still warns that a copy is not encrypted.
- A phone's list keeps the "Ideas" row, which the drawing leaves out: it is the only way there.
- The page menu has "Change icon" besides what is drawn.
- Restoring a copy does not list the pages that are joined with it.
- Still to do: the words for "signed in with no pages", and comparing the growing covers.

## Permanent delete: only half there (2027-01-02)

- The app does not yet drop a row that arrives as `_gone`, and has no "delete for good" button. **Both are needed before anyone uses it.** The drawings show no such button.
- Any member of a workspace can do it, as any member can already bin a page. A key that is not in the trash is passed over without an error. The owner may want otherwise.

## Offline against the real API (2027-01-02)

Tried once, with the API and its database on this computer and a test sign-in: writing offline then sending, a second device, and edits from both made offline. All passed. It was a script used once and not kept, and it does not cover the whole set of offline tests, or the online server.

## Skipped on purpose

| What | Why |
|---|---|
| Passwords | Google sign-in only at first. Passwords need an email service |
| A guest role | a guest would see the whole workspace, until single pages can be shared |
| Emails for invitations | the inviter shares a link instead |
| Deploying each module separately | much more upkeep. To be tried with one module in milestone 9 |
| TanStack DB's own storage and offline queue | both lost data or stopped working in our tests. We use its live data only |
| Plate's paid components | their licence forbids sharing them in an open repository |

## Not checked yet

- The sign-in limit behind Netlify and Render. The API must be told how many proxies stand before it (`PROXIES`), and that number has to be found out there. Wrong, everyone shares one limit or people can avoid it.
- The app on a real Android phone. Only the cookie test page was tried there.
- Installing it as an app, and other browsers such as Edge or Safari.
- Large amounts of notes, 1,000 or more.
- Live connections on Render over many hours.
- The design system's new pieces on a real phone, with a screen reader and with "reduce motion". Before the phone bar is used, `index.html` needs `viewport-fit=cover`, or it cannot know the phone's safe area.

More technical ones are in section 13 of [plan.md](plan.md) and section 10 of [the contract](api/contract.md).

## Loose ends

- A stage changed on the Ideas page can be lost if another device, before the two meet, splits or moves that very idea's block: the editor then writes the block anew. No words are lost. Not tried.
- The old app's marketing page. It is in Git under the tag `release-1.1`, in `src/app/(marketing)`. See [next.md](next.md).
- **The old backend is down.** Its Render service `zention` puts every change to `main` online by itself, so it broke on 2026-12-29 when the new API replaced the old code there. The new code never started there (the service calls a script it does not have), so it did not touch the old database. The last working version can be put back from Render's list of deploys.
- The API has its own copy of `api/sync-cases.json`, in its `test` folder. When the cases change here, that copy must be replaced by hand.
- Of the 7 `server` cases in that file, 2 do not run yet: the ones for `gone` and `would_loop`. They belong to parts that are not built.
- Workspaces deleted more than 30 days ago can no longer be restored, but they are not erased yet. See [next.md](next.md).
- The API does not look at the header `X-Zention-Contract` yet, and never answers `app_too_old`. Needed before there is a second version of the contract.
- Folders named `zention-profile-…` in the Windows Temp folder are left from tests and can be deleted.
