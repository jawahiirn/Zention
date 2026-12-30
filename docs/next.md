# Next

In order. **Each line with a box is one part: one branch and one short review.** A part that turns out too big is split here first. Finished parts are ticked and described in [completed.md](completed.md).

## Now: the API (milestone 2)

In its own repository, `jawahiirn/Zention-NestJs`, an ordinary NestJS app. It must not copy the module structure of this one. It follows [the contract](api/contract.md).

On the owner's computer it is in `D:\Projects\Build\nestjs\zention-api`. It is online at https://zention-api.onrender.com.

**Start**
- [x] Empty NestJS app with a health check, one test, and `CLAUDE.md` with the same working rules
- [x] Database connection and the first migration
- [x] The contract's error format and response headers
- [x] Put it online: the server on Render, the database on Neon, both free and in Singapore
- [ ] Our own backup of the online database, before real notes are stored there. Neon's free plan goes back only 6 hours

**Sign-in**
- [x] Tables for people and sessions (one session is one signed-in device)
- [x] Check a Google sign-in and create the account
- [x] The access token: a JWT for 10 minutes, and `GET /v1/me`
- [x] The refresh token: one per device, replaced at each use, a lost answer signs nobody out
- [x] End a session when an old refresh token comes back
- [x] The two web cookies, and signing out
- [x] List sessions, end one, or end all the others
- [x] Limit sign-in attempts, and accept changes only from our own site
- [x] Signing in again on one device replaces its session, so no device is listed twice

**Workspaces**
- [x] Create, rename and list workspaces
- [x] Members and roles
- [x] Leaving and removing members
- [x] Sending and withdrawing invitations
- [x] Accepting and declining invitations
- [x] Deleting a workspace. Nothing in it is erased
- [x] Undoing that within 30 days
- [ ] Erasing a workspace 30 days after it was deleted

**Sync for rows**
- [x] The merge rule alone, passing `api/sync-cases.json`
- [x] Receiving changes from a device
- [ ] Sending changes to a device, in a safe order
- [ ] Refusals and limits: `clock_ahead`, 200 ops and 1 MB per request, 64 KB per op. Bad names and stamps are refused already
- [ ] Permanent delete

**Sync for page text**
- [ ] Tickets for the live connection
- [ ] Open and save one document, with access checks
- [ ] Tell devices when rows change
- [ ] Close documents when someone is removed

**Done when** nobody can read or write another workspace's data, both projects pass the same sync cases, and this app's offline tests pass against the real API.

Useful parts of the old backend: Google sign-in, workspaces, roles, invitations. Not its passwords, guest role or token code: that keeps one refresh token per person, so signing in on a phone signs out the laptop.

## Small fixes in this app

- [ ] `packages/core/src/data/merge.ts` drops a field named like something every object has, such as `toString`, when the row already exists. The contract allows such names, and the API keeps them

## Then: connect this app to it

The list is in section 8 of [the contract](api/contract.md). These are still too big, and are to be split into tiny parts when we get here:

- [x] Renewing the tokens without the person noticing, one tab at a time (`feat/account-client`)
- [x] Sign-in screen that says "Starting the server" while Render wakes up (`feat/sign-in-screen`)
- [x] See where you are signed in, and sign out one device or all the others (`feat/devices-screen`)
- [x] Pages of their own for logging in and signing up, `/login` and `/signup` (`feat/login-pages`)
- [ ] A marketing page at `/`, as the old app had. People who are signed in or have notes on the device go straight to their notes. **Waiting for the owner:** its details
- [x] The Google client id, and one sign-in with a real Google account
- [ ] Say when a new version of the app is ready, with a button to load it
- [ ] Publish the Google project, which is in "Testing" now, before other people sign up
- Workspaces in addresses and in the data on the device
- The final sync messages, clock rules and permanent delete
- Decide what happens to notes written on a device before sign-in. **This is new:** the app went live before the API, and the contract does not cover it
- [x] Forward `/api/*` to the API in `netlify.toml`, above the rule for `/*` (`feat/api-forwarding`)

## After that

Each is split into tiny parts when its turn comes.

| Milestone | In short |
|---|---|
| 3 | A full editor and nested pages, with public sharing. Everything the old app did |
| Move old data | All notes, accounts and images from Convex, Clerk and EdgeStore. Not planned in detail yet |
| 4 | Offline and installing, tested properly on a phone |
| 5 | Themes you can edit |
| 6 | Claude and other AIs can work with your notes (MCP) |
| 7 | AI inside the app |
| 8 | Databases: tables and boards |
| 9 | More from Notion |

Details of each: sections 10 and 11 of [plan.md](plan.md).

## Questions for the owner

1. **Custom blocks:** made by you in code, or by users inside the app too? Proposed: code first. Needed by milestone 3.
2. **Who is it for:** you and people you invite, or the public? Needed before the AI work, and before inviting strangers.
3. **AI:** which provider, and how much per month at most? Needed by milestone 7.
