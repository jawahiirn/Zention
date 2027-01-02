# Decisions

## What we changed our minds about

Newest first.

| Date | Before | Now | Why |
|---|---|---|---|
| 2027-01-01 | Settings had a spacing choice: compact, normal or roomy | It is gone; the design system's own spacing is used | the owner's choice |
| 2027-01-01 | The logo, search, the save status and "+" were in the sidebar, and the status also on the page | One header across the top holds them; the sidebar is only for finding your way | the owner found it odd that the app had no header |
| 2027-01-01 | Every theme but pine had a bright sidebar | Those sidebars are deep and quiet | the owner found them too bright |
| 2026-12-31 | The screens come right after the design system; the sign-in module has no place in the order | The sign-in module comes between them | the owner wants those changes before the screens |
| 2026-12-31 | The design comes first, then a copy of the notes; connecting to the API is step 5 | Sync first, then the rest of the design system, then the screens | the owner wants notes saved on the server, and on the device while offline |
| 2026-12-31 | A shared component is added when a screen needs it | The design system is finished before the screens | the owner's choice, so that the screens go quickly |
| 2026-12-31 | The full editor is milestone 3, right after the four new features | The editor comes last, after everything else is built | once the editor starts, the owner will keep going until it matches Notion, which takes time |
| 2026-12-31 | Each part waits on its branch until the owner reviews and merges it, and the live site is published only when asked | Agents merge into `main` once the checks pass, and the live site is updated too | the owner does not want work to wait for them |
| 2026-12-31 | Sign-in is part of the core, and its screens are in the shell | Authentication is a module of its own | the owner's choice |
| 2026-12-30 | The API, the new design and the new features side by side | In the app, the design comes first. Only "a copy you hold" goes in between, right after the design's base | so that no screen is built and reviewed twice, while notes are protected early. *(Chosen by Claude, at the owner's request)* |
| 2026-12-30 | The first look: a few colours and four components, and on a phone the desktop screen, stacked | The new design system, for desktop and phone | the owner's choice. The app had no design idea of its own |
| 2026-12-29 | The API gets a new repository | It replaces the old backend in `Zention-NestJs`. The old code is kept on the branch `old-backend` | the owner already had that repository, and one is enough |
| 2026-12-29 | The old backend's clean architecture: layers, commands and ports, in its sign-in code | One folder for each subject, with a controller, a service and an entity | less code for each change. Swapping the database is not expected |
| 2026-12-29 | One long-lived cookie keeps a device signed in | Short-lived JWT access tokens plus a refresh token for each device | the owner's choice. It also suits a mobile app later, and devices do not sign each other out |
| 2026-12-29 | Large pieces of work on one branch, `new-zention`, pushed straight to `main` | Tiny parts, each on its own branch, reviewed by the owner before merging | so that every review is quick |
| 2026-12-29 | The old app stays live until the new one can do everything it did | The new app is live already, without sign-in or old notes | the owner was fine with replacing it |
| 2026-12-29 | The API is in this repository, built from modules like the app | The API has its own repository and an ordinary structure | the module idea was only meant for the front end, and the API is to be maintained separately |
| 2026-12-29 | Our own components | shadcn | the owner preferred it |
| 2026-12-28 | TanStack DB also stores the data and queues changes | It only shows live data. Our own code stores and sends | its storage and queue failed our tests with two tabs open |
| 2026-12-28 | Next.js | Vite + React | the whole app must open offline, at any address |
| 2026-12-28 | A new repository for app and backend | The app stays in the zention repository | the owner's choice |
| 2026-12-28 | Continue the old plan and the unfinished rewrite | Start over with six new goals | the owner's new direction, including freedom from BlockNote's licence limits |

## What holds now

- The screens must match the drawings, with their eight colour themes and drawn page icons. A screen is done only after it was compared by eye with its drawing. *(Owner, 2027-01-01)*
- Every screen has the app's header. On a phone it is on Pages and "You"; a page that fills the screen has the way back in its place. *(Owner, 2027-01-01; what is in it is Claude's proposal)*
- The phone's bar has icons only, each a circle like the pen button. *(Owner, 2027-01-01)*
- The logo is "Quiet evening": a setting sun whose light becomes lines of writing. White on black, turned around in dark mode, never a theme's colours. The browser tab follows the mode chosen in Settings too. *(Owner, 2027-01-02)* It was compared with 3,480 known logos by shape; a legal check is still needed before a launch.
- Sidebars are dark, not bright; pine keeps its pale one. A theme's bright colour is only in small things there, such as the new-note button. *(Owner, 2027-01-01)*
**The product**
- Six goals: own editor, independent modules, offline, AI with MCP, closer to Notion, user themes. See section 2 of [plan.md](plan.md).
- All old data will be moved, later.

**The app**
- Modules build on the core and design packages, and never use each other.
- Authentication is a module of its own, named `auth`. What the core keeps for it is named `session`, and a module can have addresses and a navigation link of its own. *(The owner's choice and agreement, 2026-12-31)*
- A module hands the shell its own part of the sidebar, such as its list of pages, so the shell knows nothing about notes. *(The owner agreed, 2027-01-01)*
- The editor is built on Plate. **Work on it starts after everything else is built.** *(The owner's choice, 2026-12-31)* Until then it stays as it is, apart from fixes. That pages, search and public sharing are not "the editor" is Claude's reading.
- Shared components are shadcn and live only in `packages/design`.
- **A page's text stays the truth about its ideas.** Each idea also has a row (`notes.ideas`), so the Ideas page need not open every page. *(Claude's choice, 2027-01-01)*
- **Changing a stage from outside the page is safe**, tried on 2027-01-01: it writes one value of the idea's block, so words typed on another device meanwhile are kept. If two devices change the stage, one wins. A page whose text is not on the device is left alone. *(Tested by Claude, `tests/unit/stage-from-outside.test.tsx`)*
- Four new features are agreed: a copy of the notes that people keep themselves, all ideas in one place, why an idea moved, and a cover that grows. The copy comes first.
- Everything that can be pressed shows it when the mouse is over it, and a second choice such as Cancel looks like a button.
- The whole app moves to the new design system, in tiny parts. What it is: section 8 of [plan.md](plan.md). The parts and the order: [next.md](next.md).

**The API** (the full text is in section 9 of [the contract](api/contract.md))
- Its code is on GitHub in `jawahiirn/Zention-NestJs`, which is public.
- Only what may be swapped gets a boundary, such as Google's keys. Complicated rules, such as merging, are plain functions without NestJS or the database.
- The database library is TypeORM, as in the old backend. Tables change only through migrations, which run when the server starts. *(Chosen by Claude)*
- Tests and development use a Postgres that is installed with the project, so Docker is not needed. *(Chosen by Claude)*
- When someone is removed, the open invitations they sent end too, so they cannot come back through one of their own. When someone leaves by themselves, the invitations stay. *(Chosen by Claude)*
- Only owners see deleted workspaces and can bring them back.
- Changes to one workspace are saved one after the other, and each changed row gets the next number. Devices will ask for what came after a number. *(Chosen by Claude)*
- Rows are stored as the exact text that was sent, so no character is refused. The database cannot search inside them quickly; search will need its own table. *(Chosen by Claude)*
- D1: each device has its own session, with a short-lived JWT and a refresh token. On the web they are in secure cookies, passed through Netlify. People can see their sessions and end them. Details: section 2 of the contract.
- D2: the API may store data it does not understand, so new modules need no API change.
- D3: about a minute's wait for the first sign-in is fine until launch. Then decide about a paid server.
- D4: Google sign-in only at first. Logging in and signing up have their own pages, `/login` and `/signup`, with the same Google button.
- D5: every member sees the whole workspace.
- The API runs on Render as a new service, beside the old backend's, and its database on Neon, both on their free plans and in Singapore. Render's own free database is deleted after 30 days. *(The owner's choice, 2026-12-29)*

**How we work**
- One tiny part per branch. Once its checks pass, the agent merges it into `main` and updates the live site, without waiting. The rules are in [CLAUDE.md](../CLAUDE.md).

## Still open

See "Questions for the owner" in [next.md](next.md).
