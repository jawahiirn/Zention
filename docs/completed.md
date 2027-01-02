# Completed

Newest first. What is still to do is in [next.md](next.md).

## 2027-01-02

**Backup, erasing and permanent delete, in the API** (pushed at the owner's word): `pnpm backup` saves the online database to the owner's computer; what a workspace holds is erased 30 days after it was deleted; rows in the trash can be deleted for good, which the app does not use yet. Checked: 124 tests, types and build.

**The tab's logo follows Settings** (`feat/tab-logo-settings`): choosing Light or Dark there also changes the logo in the browser tab; "Device" follows the device. Checked: build, unit and browser tests, and by asking Chrome which icon the tab uses.

**The logo is "Quiet evening"** (`feat/evening-logo`), chosen by the owner: a setting sun over lines of writing, in place of the Z of two leaves. The browser tab has a simpler one with fewer lines. Checked: build, unit and browser tests, and pictures in light and dark.

**The logo for dark mode** (`feat/logo-dark`): black on white, also when dark mode is chosen in Settings. The browser tab follows the device. Checked: build, unit and browser tests, and pictures in light and dark.

**The new logo** (`feat/new-logo`): a white Z with a leaf at each end, on a black square, from three ideas. Not final: see [decisions.md](decisions.md). It is in the header, on the log in page, in the browser tab and on the installed app. The drawings and the design system have it too. Checked: build, unit and browser tests, and pictures of light, dark and coloured themes.

## 2027-01-01, after the owner's remarks on the drawings

**The phone's bar is four circles** (`feat/phone-bar-circles`), all the size of the pen button, with icons and no words, as the owner asked. Screen readers still hear the names. Checked: build, unit and browser tests, and pictures in four looks.

**The phone's bar slides** (`feat/phone-bar-slides`), which the owner asked for. Every place is the same size, and the highlight sits behind the icon only. It slides to the place you go to, and the screens of the bar fade in. With "reduce motion" on, nothing moves. Checked: build, unit and browser tests, and pictures taken during the slide. Not tried on a real phone.

**The app's header** (`feat/app-header`): one bar across the top with the logo, search, the save status and "New note". The sidebar under it only has places to go. Checked: build, unit and browser tests, and screenshots from phone to desktop width beside the drawings.

**Darker sidebars** (`fix/darker-sidebars`): every theme but pine has a deep, quiet ground, in light and dark, and its bright colour is only in small things. The drawings and the design system were changed first. Checked: contrast of every text pair, build, unit and browser tests.

## 2027-01-01, matching the drawings

The sidebar, the full-width cover, the first-visit screen, the phone's Pages, Search and You, the eight colour themes, the look settings and drawn page icons. Checked with the build, unit and browser tests, and screenshots at desktop and phone width beside the drawings. Comparing them found two faults, both fixed: a theme did not reach the sheet, and the wide cover cropped its drawing.
- Not as drawn: "Plan something" starts a page with headings, since to-do lists come with the editor. The devices on "You" and the phone screens signed in were not looked at. Of the themes, only burgundy was looked at in the app. A page's first icon follows from its id, not from what it is about.
- Nothing was tried on a real phone.

## 2027-01-01, later

**The app offers a new version** instead of keeping the old one until every tab is closed. It also looks for one every hour while open. Checked with a unit test, and in Chrome against a built app: the notice appeared and Reload switched. A copy already open with the old app has to be closed once more.

## 2027-01-01

**The other scenes grow too** (`feat/scenes-grow`): the shelf fills, then its lamp is lit and its plant flowers; through the train window the sun rises, then trees blossom. With this, steps 6 and 7 are built. Checked: build, unit tests, end-to-end tests and screenshots.

**The cover follows the ideas** (`feat/cover-follows-ideas`): just planted while every idea on the page is a spark, ripe when all are done, grown in between or with no ideas. Only the cover on the page grows, not the small pieces in lists. Checked: build and a browser test.

**A scene that grows** (`feat/cover-grows`): the balcony has small pots, full plants, and plants with ripe fruit. Nothing picks the step yet. Checked: build and unit tests.

**Search** (`feat/search`): "Search" at the top of the list, or Ctrl K, finds pages by title or words and opens one. It reads what is saved on the device, so it works offline; a page never opened here has no words to search. The core gained a way to read a page's text without connecting it. Checked: build, unit tests and browser tests.

**A piece of the cover beside each page** (`feat/row-pictures`), in the list and the favourites. Checked: build, browser tests and a screenshot at phone width.

**Covers on pages** (`feat/page-covers`): every page has one of the three drawings above its title, as the design says of a page without its own picture. "Change cover" in the page menu picks another, or none. Pictures of your own are not built. Checked: build, a browser test and screenshots.

**Three drawn scenes** (`feat/cover-scenes`): a balcony, a shelf and a train window, by day in light and at dusk in dark. Claude's own drawings after the design. Not on any page yet. Checked: build and a unit test.

**Favourites** (`feat/favourites`): added and removed from the page menu, listed above the other pages. In a shared workspace everyone sees the same ones. Checked: build and browser tests.

**"Move to…"** (`feat/move-page`): a window from the page menu lists where a page can go: the top, or inside any other page. The design does not draw it, so its look is Claude's choice. Checked: build and a browser test.

**Pages inside pages** (`feat/pages-inside`): "Add a page inside" in the page menu, and a list that folds. A page inside a trashed one goes and comes back with it. If two devices put two pages inside each other, both show at the top. Checked: build, unit tests and browser tests.

**A page menu** (`feat/page-menu`): "Move to trash" is in a menu at the top of the page, in place of "Delete", with "Undo" as before. Checked: build and browser tests.

**A Trash screen** (`feat/trash-screen`): "Trash" under the list shows deleted pages, each with "Put back". Nothing is erased; deleting for good is not built. Checked: build and a browser test.

**The latest line on the Ideas page** (`feat/ideas-latest-line`): under each idea, why it last moved. With this, "why an idea moved" is done. Checked: build and browser tests.

**How it got here** (`feat/idea-history`): an idea's stage menu lists its lines, newest first, with the stage and the day. Checked: build and browser tests.

**"What changed?"** (`feat/idea-moves`): after a stage changes, in the page or on the Ideas page, one line can say why. Enter saves it, Esc skips. Each line is a row of its own (`notes.moves`), so two devices moving the same idea offline lose neither. Not shown back yet. Checked: build and browser tests.

**Change a stage on the Ideas page** (`feat/ideas-change-stage`): press the disc beside an idea. The page's text changes too, without opening it. With this, "all ideas in one place" is done. Checked: build, unit tests and a browser test.

**Changing a stage in a closed page** (`test/stage-from-outside`): tried with two devices writing at once, and found safe. What that means is in [decisions.md](decisions.md). Checked: three unit tests.

**The Ideas page** (`feat/ideas-page`): every idea by stage, with the page it is on, reached from "Ideas" at the top of the list. Done ones are folded away. The drawn phone screen has tabs for the stages; this uses the same grouped list as the desktop. Checked: build, unit tests and a browser test.

**Old notes are listed too** (`feat/idea-backfill`): each page written before the list is read once on each device, without opening it, and ideas without an id get one. A page whose text is not on the device yet is tried again next time. Checked: build and unit tests.

**A list of ideas** (`feat/idea-list`): each idea has a row of its own (`notes.ideas`), updated half a second after writing stops. Not seen anywhere yet. An idea is marked removed only if it was seen on the page and then went. Checked: unit tests.

**Each idea has an id that stays** (`feat/idea-ids`). A pasted idea, or the second half of one split with Enter, gets a new one. So does an idea cut and pasted to move it. Checked: two unit tests.

**Choose any stage** (`feat/stage-menu`): pressing an idea's stage opens a menu with all four, so it can go forward or back. Checked: build, tests and a browser test.

**The "Open a copy" window** (`feat/open-copy`): choosing a file lists what would come back; "Cancel" changes nothing, and one button brings the notes back. With this the new screens (step 4) and "a copy you hold" (step 5) are built. Checked: 64 unit tests and 20 browser tests.

**Bringing back what is missing** (`feat/restore-copy`): notes in a copy that are gone from the device come back with their text, and are queued to be synced. Doing it twice adds nothing. Checked: 64 unit tests and 19 browser tests, one of which empties the browser and restores twice.

**A saved copy can be read** (`feat/read-copy`): the app lists what would come back, without changing anything, and refuses a damaged file, another program's file or a newer format. Checked: build and 64 unit tests.

**Login and sign up with a picture** (`feat/login-screen`): the form, and beside it on a wide screen a few words and a page as it looks in Zention. A phone shows the form only. Checked: build, tests and screenshots. Google sign-in itself was not tried.

**The Account screen** (`feat/account-screen`): who is signed in, signing out, and the list of devices, laid out as drawn. Checked: build and tests. Not looked at signed in on a real account.

**Settings, with "Your notes"** (`feat/settings`): a copy of every note can be saved as a file, with the date of the last one. Signed in, the sidebar has Settings and Account instead of Log in and Sign up; Settings is there signed out too, since the copy needs no account. Checked: build, 62 unit tests, 18 browser tests.

**The sidebar folds away between a phone and a desktop** (`feat/sidebar-folds`), and opens over the page from a "Menu" button. The design does not draw tablets, so its look is Claude's choice. Checked: build, 62 unit tests, 17 browser tests.

**The phone screens** (`feat/phone-screens`): the list fills the screen with a bar at the bottom, and a note fills the screen with a way back. Search and "You" in the bar come with their own screens. Checked: build, 62 unit tests, 16 browser tests, and screenshots at phone width. Not tried on a real phone.

**The new desktop layout** (`feat/sidebar`): the sidebar on the ground and the page on the sheet. A module hands the shell its own sidebar section, so the shell still knows nothing about notes. Checked: build, 62 unit tests, 16 browser tests, and screenshots at desktop and phone width.

**First parts of the new screens** (`feat/save-status`, `feat/idea-disc`, `feat/undo-delete`): the save status has the disc, an idea's stage shows how full it is, and a deleted note can be brought back with "Undo". Checked: build, 62 unit tests, 16 browser tests. Merged; not yet published or looked at on the live site.

**Sign-in is a module of its own** (`modules/auth`). Nothing looks different.
- The login, sign-up and account pages, the Google button, the device list and its requests moved there. The core keeps the `session`.
- A module can now have addresses of its own and a place in the navigation.
- The browser tests no longer read a local sign-in setting, which made them fail on this computer.
- Checked with the build, 62 unit tests and 15 browser tests. Not tried with a real Google sign-in.
- Live since 2027-01-01 (`main@a332d03`), with everything built before it. Checked there while signed in: the account page lists this device. Sync stays off. A fresh Google sign-in was not tried.

## 2027-01-01

**Sync is built, in the API and the app, and merged** (`feat/refusals-and-limits` to `feat/close-documents` in the API, `feat/sync-*` in the app). **The live app does not sync yet.** That is the last part, after the backup.
- The API takes the contract's limits and refuses stamps too far ahead, gives tickets, saves page text, tells devices when rows change, and closes open pages when someone loses access.
- The app signs its requests, keeps a workspace for each person, moves earlier notes into it, and syncs rows and page text the contract's way, with its clock rules.
- Checked: 121 API tests, 61 app unit tests, 15 browser tests against the stand-in, and two browsers syncing through the real API on a computer with a test sign-in. On the online server: the ticket address answers and the live connection opens. Not checked there: syncing while signed in.

## 2026-12-31

**The design system is finished** (`feat/design-system`). No screen uses the new pieces yet. It is on the live site (`main@d5cfce1`, published by the owner): the live styles are the new ones, `/notes` opens and `/api` reaches the API. Netlify says the team's credits for this billing cycle are used up and production deploys are paused.
- Tokens: five cover colours, the code font, the shadow of floating things, the three movement times, the sidebar and page widths, and the dimming behind a dialog (ours; the design names none). With "reduce motion" on, nothing in the app moves.
- Components: `Field` (input with label, help and error), `DropdownMenu`, `Dialog` (rises from the bottom on a phone), `Message` with "Undo", `SaveStatus`, `PageRow` and `PhoneBar`.
- Checked with the build, the unit and browser tests, and pictures of each in light and dark, with a mouse and as a phone. Not tried on a real phone or with a screen reader, and "reduce motion" was not looked at.

**The newest app is on the live site** (`main@3dcfcb0`). Checked: the live site serves the new build, opens signed in, and `/api` reaches the API. 50 unit tests and 10 browser tests passed first.

**The app can put all notes into one file** (`feat/notes-copy-file`). Nothing in the app offers it yet.
- `core.makeCopy()` gives the file's contents: format version 1, every row, deleted notes too, and the text of every page. Nothing about sign-in.
- Checked with a browser test that writes notes and reads them back from the copy, besides the build and the other tests.

**The disc** is in `packages/design` (`feat/design-disc`).
- Empty, a third, half, two thirds, full with a tick, dashed, and a problem sign. It takes the theme's colours and fills in 200ms, or at once with "reduce motion".
- No screen shows it yet.
- Checked with the build, 50 unit tests and 9 browser tests, and by looking at a picture of all its states in light and dark.

**The API sends changes to devices** at `POST /v1/workspaces/{ws}/sync/pull` (`feat/send-changes` in the API, section 4.2 of [the contract](api/contract.md)).
- A device gets the rows that changed since its last visit, up to 500 per collection, and misses none, even while others are writing.
- Checked with 109 tests against a real Postgres, 5 of them new. Not tried against the online server.

**Browser tests of two worktrees no longer meet** (`fix/e2e-own-ports`).
- Each checkout gets its own ports, chosen from its folder, and starts its own servers. A port that is already taken stops the run with an error.
- Checked with the build, 47 unit tests and 9 browser tests, and by running the browser tests in two checkouts at the same time.

**The base of the new design is on the live site** (`main@ae7a710`), published at the owner's request. Checked: the live site serves the new fonts and styles, `/login` opens, and `/api` still reaches the API.

**Everything that can be pressed shows it** (`feat/design-hover`). This finishes the base of the new design.
- Under the mouse, or a finger, filled buttons get darker and the others get the `accent` background. A button that opened a menu will keep it; the app has no menus yet.
- Checked with the build, 47 unit tests and 9 browser tests, and by hovering in a test browser.

**Buttons and inputs are 48px high on touch screens** (`feat/design-touch-sizes`).
- On any screen you touch, a phone or a tablet. With a mouse they stay as they were. The idea's stage button too.
- Google's sign-in button is Google's own and stays 40px.
- Checked with the build, 47 unit tests and 9 browser tests, one of them as a phone. Not tried on a real phone.

**The new design's text sizes** (`feat/design-text-sizes`).
- Page titles are 40px on a wide screen and 30px on a phone, headings 28, 22 and 18, writing 17 on 28, buttons 14 with a mouse and 16 for touch, dates and save messages 13.
- They replace Tailwind's sizes of the same names, so components get them without new class names.
- Checked with the build, 47 unit tests and 8 browser tests, and by measuring in Chrome. Not tried on a touch screen.

**The two fonts** are in the app (`feat/design-fonts`).
- Bricolage Grotesque for titles and headings, Instrument Sans for everything else. A theme can change either.
- The app carries the files (two packages from Fontsource, SIL Open Font License), and stores them for offline use.
- Checked with the build, 47 unit tests and 8 browser tests. In Chrome, both fonts still loaded after the server was shut down.

## 2026-12-30

**The new design's corners and keyboard focus** (`feat/design-corners-focus`).
- Corners are 4 for small marks, 8 for buttons, inputs and rows, 12 for blocks and menus, 20 for the sheet. All follow the theme's corner radius. Badges are no longer fully round.
- Keyboard focus is two lines, one in `background` and one in `foreground`, on everything that can be focused. The title and the note's text show the caret only.
- Checked with the build, 47 unit tests and 8 browser tests, and by keyboard in Chrome in light and dark.

**The new design's colours** are in the app (`feat/design-colours`).
- A greener ground and text, a stronger edge for inputs and outline buttons, and the new names `sidebar`, `highlight` and `marigold`, in light and dark.
- They are still worked out from the primary colour and the tint, so changing either still changes them. `highlight` and `marigold` are fixed.
- No screen uses the three new names yet. The ground shows when the layout part puts the sidebar on it.
- Checked with the build, 47 unit tests and 8 browser tests, and in Chrome: the default theme gives the design's values in light and dark.

## 2026-12-29

**The app has sign-in**, hidden until `VITE_GOOGLE_CLIENT_ID` is set (see `apps/web/.env.example`). It does not sync notes yet.
- `/login` and `/signup` are pages of their own. `/account` shows the person and their devices.
- Sign in with Google, sign out, see your devices, and sign out one or all the others.
- Expired tokens are renewed unnoticed. If the server does not answer, everyone stays signed in.
- Checked with 12 unit tests, and by a script using two separate Chrome profiles, against the real API and a real database. The script is not kept in the repository. Only Google was replaced by a stand-in. Afterwards the owner signed in with a real Google account, on their own computer.

**The API receives changes to rows** at `POST /v1/workspaces/{ws}/sync/push` (section 4.1 of [the contract](api/contract.md)).
- Changes from many devices at once wait for each other, so none is lost. Bad names and stamps are refused as `invalid`.
- The database for tests and development now stores every character. On Windows it could not store emoji.
- Checked with 102 tests against a real Postgres, among them 4 of the 7 shared server cases.

**The merge rule was built in the API**, as a plain function (section 4.3 of [the contract](api/contract.md)). Nothing uses it yet. Checked with the 12 shared merge cases, in every order and repeated.

**Workspaces were built in the API**, as section 3 of [the contract](api/contract.md) describes them:
- Creating, renaming, listing and deleting workspaces. Owners can bring a deleted one back for 30 days.
- Members, their roles, leaving and removing. A workspace always keeps an owner, even when two leave at the same moment.
- Inviting, withdrawing, accepting and declining. An invited person is not a member until they accept.
- Each part had its own branch, merged into the API's `main`.
- Checked with 75 tests against a real Postgres, 34 of them new, and by starting the built server on an existing database.

**Sign-in was built in the API**, as section 2 of [the contract](api/contract.md) describes it:
- Google sign-in, a 10-minute access token, and a refresh token for each device that is replaced at each use.
- A lost answer signs nobody out. A copied refresh token ends only that session.
- Signing out, listing the signed-in devices, ending one or all the others.
- Changes are accepted only from our own site, and sign-in is limited to 10 a minute from one address.
- Under it: the database with its migrations, and the contract's error format and headers.
- Each part had its own branch, merged into the API's `main`.
- Checked with 41 tests against a real Postgres, and by starting the built server. **Not yet tried with a real Google account**; see [left-out.md](left-out.md).

**The API was started**, in its own repository: an empty NestJS app that answers `GET /health`, with one test and its own `CLAUDE.md`.
- Merged into `main` in `D:\Projects\Build\nestjs\zention-api`.
- Checked with its typecheck, test and build, and by starting the built server and opening `/health`.

**The new app went live** at https://zention.netlify.app, replacing the old one.
- Netlify builds it from `netlify.toml`.
- Without an API it contacts no server and shows "Saved on this device only". Changes stay queued, to be sent once there is an API.
- Tried on the live site in a clean, phone-sized browser: write a note, go offline, reload, note still there.
- Commits `410764d` to `30be27c`.

**The API contract was written and accepted:** [api/contract.md](api/contract.md), with example cases for the sync rules in `api/sync-cases.json`.

**The API is online** at https://zention-api.onrender.com, on Render's free plan, with its database on Neon. Checked from outside: it answers, made its tables, refuses false sign-ins, and refuses changes that do not come from our own site.

**Sign-in cookies were tested** between Netlify and Render, on the computer and on the owner's Android phone. They work, so no domain of our own is needed for sign-in. The test service, site and branch are deleted. Results: section 10 of the contract.

**Components moved to shadcn**, in `packages/design`.

**Netlify passes `/api` on to the API** (2026-12-30). Checked on this computer with Netlify's own local server and the real API online: answers, refusals and both sign-in cookies come through unchanged, and the app's pages still open. It works on the live site too.

**Sign-in is live** (2026-12-30). The owner signed in with Google at https://zention.netlify.app, and the API lists that one device.

**Fixed:**
- Text arriving from another device while a note was opening could stay invisible or crash Notes.
- The Quote button put its text in the block above.
- Dark mode was nearly black.

**The screens follow the newer drawings** (2027-01-01): the writing page and its path, search, Ideas, why an idea moved, restoring a copy, log in, account, and the phone screens. The spacing setting was taken out, at the owner's wish. Each part passed the unit and browser tests and was looked at in screenshots; what still differs is in [left-out.md](left-out.md).

## 2026-12-28

**The foundation was built** (milestone 1, commit `bf078c6`):
- The core: data saved on the device, sync, modules, actions and events.
- The shell, and the first module, Notes, which also runs alone.
- Notes has a title, text, headings, quotes and one custom block, "Idea".
- Text and rows edited on two devices merge. Tested against a small stand-in server, not a real API.
- A module that crashes leaves the rest working. The build fails if a module reaches into another module.

**A new plan replaced the old one:** [plan.md](plan.md).

**The repository was cleaned up:** old branches were backed up to one file, then deleted.

## Screens matched to the drawings (2027-01-01)

Desktop and phone screens brought closer to the drawings, screen by screen. Checked with 81 unit and 36 browser tests, and by screenshots in Chrome. Kept local until the owner said to push and publish, on 2027-01-02. What still differs is in [left-out.md](left-out.md).

## Checks at the last code change

47 unit tests and 9 browser tests pass, in Chrome on Windows.
