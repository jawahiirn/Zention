# Next

**Each line with a box is one part: one branch and one short read.** A part that turns out too big is split here first. Finished parts are ticked and described in [completed.md](completed.md).

## The order

The owner set steps 1 to 4 on 2026-12-31. Take the first unticked part of the first step that is not finished. **When a step is done, its work is merged and published, and the next one starts without asking.**

1. **Sync:** notes reach the server, and wait on the device while offline
2. **Finish the design system:** tokens and shared components, not screens. It touches other files than sync, so it can run beside it
3. **Sign-in as its own module.** It starts when sync is done, since both change the same code. Before the screens, so the sign-in screens are restyled once, in their new home
4. **Build the screens**, quickly
5. **Finish "a copy you hold"**
6. **All ideas in one place**, then **why an idea moved**
7. **Pages** (milestone 3 without the editor), with covers, and then **a cover that grows**

The order of steps 5 to 7 is Claude's proposal. **The full editor comes last**, after everything else on this page and in "After that". The owner decided this on 2026-12-31. Today's editor gets fixes only.

## Built on 2027-01-02, on the owner's computer only

Nothing is pushed, so nothing is ticked. The owner looks at the screens first. In the API, each is a branch of its own from `main`:

- `feat/backup`: `pnpm backup` saves the online database to this computer. **The owner has to add its address** (the API's `README.md`)
- `feat/erase-workspaces`: what a workspace holds is erased 30 days after it was deleted
- `feat/purge` (on nothing else): permanent delete of rows in the trash, with their text

In this app, on top of the screen branches: the dropped field name is fixed, and the phone bar takes the theme's colours.

## Match the drawings (now)

The owner agreed on 2027-01-01, themes and page icons included. It comes before anything else left on this page. The editor is not part of it. **A part is ticked only after its screenshot was looked at beside the drawing.**

- [x] The sidebar: "Pages" label, Trash, Settings and Account
- [x] The app's header: logo, search, the save status and "New note"
- [x] The cover runs across the whole sheet
- [x] First visit: "Start with one page", with starters
- [x] Phone: the bar with Pages, Search and You, the "You" screen, and "Continue writing"
- [x] The eight colour themes of the drawings
- [x] Settings: light or dark, theme and your own colour, writing font (spacing was taken out: the design system's own is used), and how many pages there are
- [x] A drawn icon for a page, chosen from its menu

The parts above were worked from 5 of the 31 drawings. The other 26 follow, agreed on 2027-01-01, in this order. Editor parts (highlights, to-do lists, the "/" menu) stay for later.
- [x] Writing page, dark first: the balcony drawing as drawn, with its night version
- [x] Writing page: star and page menu along the top of the sheet; the save status has moved to the header (no "Share" until public sharing is built)
- [x] Writing page: where the page is ("Pages / Balcony garden"), at the left of that row
- [x] Writing page: sidebar rows (the arrow at the end of a row, Account)
- [x] The app says "page", as the drawings do ("Your notes" stays where they draw it)
- [x] Page menu and the "Undo" message ("Change icon" is added to the drawn menu)
- [x] Search (no "Edited …" line: a page does not keep when it was last edited)
- [x] Ideas
- [x] Why an idea moved (on a phone it opens in the page, not as a sheet from the bottom)
- [x] Restoring a copy (without the list of pages that are joined with the copy)
- [x] Log in: the drawn balcony beside the form
- [x] Account and devices
- [ ] Signed in with no pages: its own words
- [x] Phone: page header, the list, search (no bar under it)
- [x] Phone: ideas one stage at a time, and the page menu as a sheet
- [x] Phone: settings, log in, You
- [ ] The other coloured versions (burgundy, indigo, sunny) and the growing covers

## Sync (step 1)

The split is Claude's proposal. It follows [the contract](api/contract.md). The stand-in server gets each new endpoint too, so the tests keep working. **The live app stays on "this device only" until the last part.**

**In the API**
- [x] Refusals and limits (listed under "Sync for rows" below)
- [x] Tickets for the live connection
- [x] Open and save one page's text, with access checks
- [x] Tell devices when rows change
- [x] Close documents when someone is removed
- [ ] Our own backup of the online database. It must be in place before real notes are stored

**In this app**
- [x] Sync requests carry the sign-in and renew it
- [x] A workspace for the person: create or open it, and keep the device's data under it
- [x] Notes written before sign-in move into that workspace. **Claude's proposal; the owner can say otherwise**
- [x] Fetch changes for all collections in one request
- [x] Send changes and handle each answer, a refusal included
- [x] The clock rules
- [x] Sync the text inside notes, and clear it from the queue only when the server has stored it
- [x] Hear about changes from the server instead of asking every 3 seconds
- [ ] Turn it on for the live site, after the offline tests pass against the real API

Permanent delete waits until there is a trash to delete from.

## Also open in this app

Done before this list: renewing tokens, the sign-in screen, the device list, the login pages, the Google client id and the forwarding of `/api`.

- [ ] A marketing page at `/`. People who are signed in or have notes go straight to their notes. **Waiting for the owner:** its details
- [x] Say when a new version of the app is ready, with a button to load it
- [ ] Publish the Google project, which is in "Testing" now, before other people sign up

## The API (milestone 2)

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
- [x] Sending changes to a device, in a safe order
- [x] Refusals and limits: `clock_ahead`, 200 ops and 1 MB per request, 64 KB per op. Bad names and stamps are refused already.
- [ ] Permanent delete

**Sync for page text**
- [x] Tickets for the live connection
- [x] Open and save one document, with access checks
- [x] Tell devices when rows change
- [x] Close documents when someone is removed

**Done when** nobody can read or write another workspace's data, both projects pass the same sync cases, and this app's offline tests pass against the real API.

Useful parts of the old backend: Google sign-in, workspaces, roles, invitations. Not its passwords, guest role or token code: that keeps one refresh token per person, so signing in on a phone signs out the laptop.

## Authentication as its own module (step 3)

The owner decided this on 2026-12-31. The screens were in `apps/web/src/account`, and the token client in the core was called `account`. The names are the owner's: `auth` for the module, `session` for what stays in the core. The owner agreed the split on 2026-12-31. It is for this app only.

- `session`, in the core: who is signed in, renewing tokens, requests in their name, signing in and out (these change the cookies, so they take turns with renewing)
- `modules/auth`: login and sign-up pages, the Google button, the account page with its device list, and the link in the navigation

- [x] Explain the architecture to the owner, and agree how this is done. Agreed on 2026-12-31
- [x] Let a module add its own addresses (`/login`, `/signup`, `/account`) and something in the navigation. Today it gets one page under `/<its name>`
- [x] Rename `account` to `session` in the core. It stays there because syncing needs it too
- [x] Move the screens into `modules/auth`, with the device list and its requests

## Small fixes in this app

- [x] Browser tests run in two worktrees at once: each checkout has ports of its own and reuses no server (`fix/e2e-own-ports`)
- [ ] `packages/core/src/data/merge.ts` drops a field named like something every object has, such as `toString`, when the row already exists. The contract allows such names, and the API keeps them

## Move to the new design (steps 2 and 4)

The owner decided this on 2026-12-30. It is work in this app only, so it can go on beside the API. What the design is, with its links: section 8 of [plan.md](plan.md). The order is Claude's proposal.

**The base**
- [x] Colours: a greener ground and text, a stronger edge for inputs, and the new names `sidebar`, `highlight` and `marigold`
- [x] Corners, and a keyboard focus that shows on every colour
- [x] The two fonts, carried by the app so they work offline
- [x] Text sizes for titles, headings, writing and buttons
- [x] Buttons and inputs: 48px high for touch
- [x] A background under the mouse on everything that can be pressed. A button keeps it while its menu is open

**The rest of the design system (step 2)**

The owner wants it finished in the next pull request or phase. So it may be one pull request, even above 200 lines. The list is Claude's reading of the design system.

- [x] The disc
- [x] The tokens still missing: five cover colours, the code font, the shadow of floating things, movement times, sidebar and page widths
- [x] Input with a label, help and error
- [x] Menu that opens from a button
- [x] Dialog, rising from the bottom on a phone
- [x] A message with "Undo"
- [x] Save status: the disc and its words
- [x] Page row
- [x] Phone bar

Not in it: the "/" menu and the format bar (editor), and the cover drawings (pages).

**The screens (step 4)**
- [x] The disc in the Idea block, for its four stages
- [x] The save status in place of today's words
- [x] Desktop: the sidebar on the ground, and the sheet beside it. A module hands the shell its own sidebar section; the owner agreed this on 2027-01-01
- [x] The sidebar folds away between 768 and 1024px
- [x] Phone: the Pages screen, and a note that fills the screen
- [x] Phone: the bar at the bottom
- [x] Login and sign up, with a picture or video and a few words beside the form, not plain shapes
- [x] Signed in: Settings and Account in place of the Log in and Sign up buttons
- [x] The Account screen
- [x] The Settings screen
- [x] "Undo" after deleting a note

**With the pages**, because the features do not exist yet: covers and their drawings, search, and the page menu.

**With the editor:** the "/" menu and the phone's format bar.

**Done when** every screen the app has today matches the design in light and dark, on a phone and on a desktop, and changing the primary colour still changes all of them.

## The four new features (steps 5 to 7)

The owner agreed to all four on 2026-12-30, the copy first among them. They are drawn in the [screens](https://claude.ai/artifact/661H7zxMqNtUPFoHPg8oJz). They are work in this app only. The order of the parts is Claude's proposal.

**1. A copy you hold.** Its Settings page uses the new screen from step 4.
- [x] Make one file with all notes, in `packages/core`. It says which version of the format it is, and holds nothing about sign-in
- [x] A Settings page with "Your notes": save a copy, and the date of the last one. If the new Settings screen is not there yet, a plain page
- [x] Read a copy and list what would come back, without changing anything. A damaged file, another program's file or a newer format is refused
- [x] Bring back what is missing. Tested by emptying the browser and restoring, and by restoring twice
- [x] The "Open a copy" window: the list, Cancel, and the button that brings the notes back

What it cannot do: a copy joins with what is there, and the newest change wins. So it brings back notes that are gone from the device, but not a note in the trash, nor words deleted from a note that still exists. The file is not encrypted, so the page must say that anyone who has it can read it.

**2. All ideas in one place**
- [x] Choose any stage from a menu. Today an idea only steps forward
- [x] Give each idea an id that never changes. A pasted idea gets a new one
- [x] Keep a list of ideas for each page, updated shortly after writing stops
- [x] Fill that list once for the notes that already exist
- [x] The Ideas page: read the list by stage, and open an idea's page
- [x] Try out changing a stage in a page that is not open, and write down whether it is safe
- [x] Change the stage on the Ideas page, if it is

**3. Why an idea moved.** After the first two parts of feature 2.
- [x] One optional line, "What changed?", when the stage changes
- [x] The history of those lines on the idea
- [x] The latest line on the Ideas page

Risk: an idea's data is saved as one piece, so if two devices move the same idea offline, one line can be lost. Decide in the first part whether each line gets a place of its own.

**4. A cover that grows.** After the covers that come with the pages, and the list of ideas from feature 2.
- [x] One drawn scene that grows in three steps, in light and dark
- [x] The step follows the stages of the page's ideas
- [x] The other scenes grow too

**Done when** a person can empty the browser and get every note back from their file, and the other three work offline.

## Pages (step 7)

Milestone 3 without the editor. The split is Claude's proposal (2027-01-01). Pages stay in the collection `notes.items`, with new fields; nothing moves, and the contract does not change. Every part is work in this app only.

- [x] A Trash screen: see deleted pages and bring one back
- [x] A page menu, with "Move to trash" in place of the "Delete" button
- [x] Pages inside pages: "Add a page inside", a tree that folds, and a page inside a trashed page goes and comes back with it
- [x] "Move to…": put a page inside another, or back at the top
- [x] Favourites, at the top of the list
- [x] Three drawn scenes in `packages/design`, in light and dark
- [x] "Change cover" in the page menu, and the cover above the title
- [x] A small piece of the cover beside each page in lists
- [x] Search titles and text, in a panel (Ctrl K)

**Not in this split, because each needs the owner:** public sharing, deleting for good, pictures of your own as covers, and page icons.

## After that

Each is split into tiny parts when its turn comes.

| Milestone | In short |
|---|---|
| 3 | Nested pages, trash, search, covers and public sharing |
| 4 | Offline and installing, tested properly on a phone |
| 5 | Themes you can edit |
| 6 | Claude and other AIs can work with your notes (MCP) |
| 7 | AI inside the app |
| 8 | Databases: tables and boards |
| 9 | More from Notion |
| Last | The full editor |
| After the editor | Move old data: all notes, accounts and images from Convex, Clerk and EdgeStore. Old notes need the editor's blocks. Not planned in detail yet |

Details of each: sections 10 and 11 of [plan.md](plan.md).

## Questions for the owner

1. **Custom blocks:** made by you in code, or by users inside the app too? Proposed: code first. Needed when the editor starts.
2. **Who is it for:** you and people you invite, or the public? Needed before the AI work, and before inviting strangers.
3. **AI:** which provider, and how much per month at most? Needed by milestone 7.
