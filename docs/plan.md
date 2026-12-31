# Zention: plan for the new application

Written 2026-12-28, updated 2026-12-29 (API kept separate, shadcn). Replaces `D:\Projects\Build\zention-plan\plan.md`.

Lines marked **Decided** come from the owner. Lines marked **Proposed** are recommendations still open to change. This is the long-term plan. For what is done and what comes next, see [README.md](README.md).

## 1. Where we start

The old app (commit `598c6d9`, live until 2026-12-29) is a small part of Notion:

- a BlockNote rich text editor, nested pages, icon, cover, trash and search
- public sharing through a preview link

It runs on Convex, Clerk and EdgeStore. The unfinished rewrite (the old `fixing-security-issues` branch plus the NestJS backend repo) adds sign-in, workspaces, roles and invites, but has no pages or editor.

### Where the work happens (Decided)

- The new app is built in this repository (`jawahiirn/Zention`), on the branch `new-zention`, created from `main`. **This repository is the frontend.**
- **The API is a separate project in its own repository**, maintained on its own (3.7).
- Only what is useful is copied over from the old code.
- Work is done in tiny parts, each on its own branch, merged by the agent once the checks pass (rules in [CLAUDE.md](../CLAUDE.md)).
- `new-zention` was merged into `main` and put live on 2026-12-29, earlier than first planned ([decisions.md](decisions.md)).
- Existing data is migrated later, as its own piece of work (section 11).

## 2. Goals (Decided)

1. **Own editor** built on Plate, with custom blocks and features, free of BlockNote's licence limits.
2. **Independent modules** around one core. Each module runs with only the core. Modules never talk to each other, so one failing does not stop the rest.
3. **Installable and offline** (PWA), exploring TanStack DB.
4. **AI features with MCP**, to manage ideas and work on them together with AIs.
5. **Closer to Notion**, beyond the editor of today.
6. **Theming and a design system** users control: primary colour, theme colours and more.

## 3. Frontend architecture (Approved 2026-12-28)

Sections 3.1 to 3.6 and 3.8 are about the frontend only. The API does not follow this structure.

### 3.1 The recommendation

**One frontend repository, many modules, one core. Build modules to be separable from day one, but deploy them together until a module has a reason to be separate.**

This gives most of what micro-services promise (isolation, clear ownership, running one part alone) without the cost of operating many services alone.

| Option | Failure isolation | Run a module alone | Upkeep | Verdict |
|---|---|---|---|---|
| Ordinary single app | poor | no | low | does not meet goal 2 |
| **Modules + core, deployed together** | good for load and render errors | yes | low | **start here** |
| Every module deployed separately | the same in the browser, plus independent releases | yes | high; offline devices can hold module versions that do not match | later, per module |

**An honest limit:** separate deploys do not add crash protection in the browser. All modules share one browser tab, so an endless loop or memory leak in one freezes them all either way. Only an iframe or a worker isolates that. Use an iframe for untrusted blocks.

### 3.2 Overview

```
                    apps/web (shell: layout, routes, loads modules)
                                     |
   +----------+-----------+----------+---------+----------+----------+
   | editor   | databases | media    | ai       | themes   | sharing  |   modules
   +----------+-----------+----------+---------+----------+----------+
                                     |  (only downwards)
          core: sign-in, data + sync, design system, registry, events
                                     |
- - - - - - - HTTPS + WebSocket, a written contract - - - - - - -
                                     |
             the API: separate repository, ordinary NestJS (3.7)
```

**Changed 2026-12-31:** authentication is to be a module of its own, not part of the core. How: [next.md](next.md).

### 3.3 Repository layout

```
apps/web/       shell (Vite + React)
packages/
  core/         client core: data, sync, registry, actions, events
  design/       design tokens and shadcn components
modules/
  notes/        src/, plus dev/ to run it alone
tools/
  sync-server/  stand-in for the API in development and tests; not the real API
```

`dev/` holds a tiny host page: core plus this one module. `pnpm dev:notes` runs notes alone. That is the test of "only needs the core".

### 3.4 What a module is

Each module exports one manifest. The shell and core know nothing else about it.

```ts
export default defineModule({
  id: "databases",
  coreVersion: "^1",          // refused if the core does not match
  routes: [...],
  blocks: [...],              // appear in the editor's slash menu
  settings: [...],
  actions: [...],             // see 3.6
  collections: [...],         // the data it owns
});
```

### 3.5 The rules

1. **A module imports only core and design.** `pnpm check:boundaries` fails the build otherwise.
2. **A module owns its data.** It cannot open another module's collections. It refers to things by id.
3. **Modules meet only through core**, in three ways:
   - **Registry:** databases registers a "table" block; the editor displays it without knowing what a database is.
   - **Events:** "page deleted" is announced; whoever cares reacts.
   - **Actions:** a named operation anyone can request by name. If the module is missing, the caller gets "unavailable", not a crash.
4. **Every place a module appears has its own error boundary** with a retry, including each block in a page. These catch rendering errors only, so modules must handle their own async errors.
5. **An unknown or failed block shows a placeholder and its data is kept.**
6. **Keep core small.** If core breaks, everything breaks. Something goes into core only when two modules need it.

### 3.6 Actions: one definition for buttons and in-app AI

```ts
defineAction({
  name: "pages.create",
  description: "Create a page in a workspace",
  input: z.object({ workspaceId: z.string(), title: z.string() }),
  access: "write",
  run: ...
});
```

The same action is used by the interface and by the in-app AI as a tool. A new module becomes usable by the in-app AI as soon as it registers its actions. These checks are for convenience only: **the API checks every permission itself.**

The MCP server belongs to the API project and defines its own tools there, because it must work with no browser open.

### 3.7 The API (Decided 2026-12-29: separate)

**An ordinary NestJS application in a repository of its own (`Zention-NestJs`), with its own structure, tests, releases and hosting.** It has no module manifests, registry or matching module names, and shares no code with this repository. It is organised by what the server needs, for example auth, workspaces, sync, pages, files and MCP.

What joins the two is a [written contract](api/contract.md) (accepted 2026-12-29), not shared code:

- **Endpoints:** the API publishes an OpenAPI description. This repository generates its typed client from it.
- **Sync:** the messages and conflict rules are written down, with a file of example cases (edits in, expected result out). Both projects run the same cases in their own tests, so their separate code cannot drift apart unnoticed.
- **Versions:** offline devices run old frontends for days, so the API keeps accepting the previous contract version.

What is useful for Google sign-in, workspaces, roles and invites is copied over from the old backend repository. Passwords, the token code and the guest role are not. The API may be developed side by side with the frontend, but never inside this workspace. `tools/sync-server` stays here only so the frontend can run and be tested without the API.

### 3.8 Testing the separate-deploy idea

Once two modules exist, deploy one optional module on its own (Maps suits this) with Module Federation. Keep it only if:

- a new version goes live without redeploying the app;
- the app still works with it missing or broken;
- a version made for another core is refused and the last good one kept;
- it opens offline after one online visit;
- only one copy of React and Yjs is loaded.

If not, it returns to the shared deploy with no change to its code boundaries.

## 4. Technology

| Part | Choice | Status and notes |
|---|---|---|
| Frontend | **Vite + React** (Decided) | the whole app opens offline at any address; Next.js static export cannot serve page ids unknown at build time |
| Repository | pnpm workspaces | Turborepo can come later if builds get slow |
| Editor | **Plate** (Decided) | `platejs` 53.6.4, MIT. Version 54 is in beta with heavy activity, so pin versions |
| Page text | Yjs (Proposed) | merges offline edits; Plate supports device storage and Hocuspocus together |
| Structured data | **TanStack DB** for live data in memory, IndexedDB for storage | see section 5 for why its own storage and queue are not used |
| Live sync server | Hocuspocus (Proposed) | MIT |
| Components | **shadcn + Tailwind** (Decided) | the code lives in `packages/design` only; colours come from our tokens |
| API | NestJS + Postgres, separate repository (Decided) | reuse sign-in, workspaces, roles and invites from the rewrite |
| Files | Cloudflare R2 (Proposed) | |
| Public pages | HTML rendered by a Netlify function in this repository, with data from the API (Proposed) | the blocks' code lives here, so the API need not know about Plate; gives fast pages and link previews |
| MCP | official TypeScript SDK (Proposed) | |

**Licence rule:** Plate's npm packages checked (`platejs`, yjs, ai, docx-io, dnd, table) are MIT. Plate Plus templates and components are commercial and forbid redistribution: do not copy them into an open source repo.

## 5. Offline: what TanStack DB does and does not do

It is a store on the device with live queries and a queue for unsent changes. **It is not a sync service.** We still write:

- server endpoints to send and receive changes
- protection against the same change being applied twice
- rules for conflicting edits (its guides describe none)

**Tested on 2026-12-28.** Two of its add-ons were set aside:

- **SQLite storage** (release candidate): with a second tab opening during a write, it failed with "database is locked" and the first tab stopped syncing for good.
- **Offline queue:** in any tab but one, it skips the saved queue, so an offline edit there is lost.

What we use instead, in `packages/core/src/data`: rows and a send queue in IndexedDB, saved together in one step. One tab at a time talks to the server. Page text goes in Yjs.

| Conflict | Result |
|---|---|
| Same page edited on two devices | both merged |
| Different fields of one row | both kept (each field carries the time of its last edit) |
| Same field | the latest edit wins, by the time it was made. A device with a wrong clock can win or lose unfairly; to be handled in the real API |
| Deleted here, edited there | goes to trash with the edit, recoverable |

AI and public sharing need a connection. Everything else should work offline.

## 6. Editor

Phase 1 matches the old app and basic Notion writing: text, headings, lists, to-do, toggle, quote, callout, code, divider, simple table, image, slash menu, drag handle, markdown shortcuts, page links.

**Custom block kit:** a block is one folder with its data shape, editing view, static view (for public pages and export), plain-text form (for search and AI) and offline fallback. Every built-in block uses the same kit, so custom blocks are never second class.

Old BlockNote pages need a converter to Plate (section 11).

## 7. AI and MCP

**Zention as an MCP server (first).** Connect Claude or another MCP client to your workspace: search, read, create pages, add to a page, organise ideas. It is part of the API project.

**AI inside Zention (second).** Write, rewrite, summarise, ask questions across your pages, turn a rough idea into a structured page.

**Zention as an MCP client (later).** Its AI uses outside tools you connect.

Rules:

- **AI edits arrive as suggestions** you accept or reject. A direct-write mode can be switched on per connection.
- Access is per connection, limited to chosen workspaces and to read or write, and can be revoked. AI never exceeds the permissions of the user it acts for.
- Every AI change records who, when and which tool, and can be undone.
- Page text is data, not instructions: a page containing "delete everything" must not trigger actions. Deleting and publishing always ask.
- Model keys stay on the server, with a spending cap per user.
- Follow the MCP specification of 2026-07-28: Streamable HTTP and OAuth. This needs a sign-in and consent screen, which is real work.

## 8. Theming and design system

Three layers, so a user changes a few values and everything follows:

1. **Base:** the user's choices: primary colour, neutral tint, background, corner radius, density, fonts.
2. **Meaning:** shadcn's names (`background`, `foreground`, `primary`, `muted`, `accent`, `border`, `destructive`), worked out from base for light and dark.
3. **Components:** shadcn components in `packages/design`, using layer 2 through Tailwind classes such as `bg-primary`.

- Components are added there with `pnpm dlx shadcn add <name>`. The design's own components are built before the screens (decided 2026-12-31). Modules import them and never add their own copies.
- Modules may use only layers 2 and 3. Tailwind's own colours are removed, and `pnpm check:boundaries` rejects fixed ones. Without this, theming breaks with each new module.
- Shades are generated from the chosen colour, with a contrast check and warning.
- Presets, live theme editor, import and export as a file.
- Themes per user, optionally a workspace default. Fonts also per page.
- The public page uses the author's theme, which makes sharing more distinctive than Notion.

### The design (Decided 2026-12-30)

- **The rules**, with every colour, size and component: [Zention design system](https://claude.ai/artifact/Uf6wb8dQdpfrQEB3BTPvuW). Read it before changing how anything looks.
- **The screens**, 16 for desktop and 15 for the phone: [Zention screens](https://claude.ai/artifact/661H7zxMqNtUPFoHPg8oJz). Its four new features are agreed, and their parts are in [next.md](next.md). Its colour themes are still an idea; see [ideas.md](ideas.md).
- Both links open only for the owner and for Claude sessions connected to the owner's account. If you cannot open them, ask; do not guess.

In short:

- **The page is a sheet on a quiet green ground.** Navigation is on the ground, writing is on the sheet. So few lines, boxes and shadows are needed.
- **A disc that fills up shows how far something is:** an idea, or saving. It is never decoration.
- **A phone is not a small desktop.** Under 768px a bar at the bottom replaces the sidebar, and one thing shows at a time. Nothing you tap is smaller than 44px.
- **Fonts:** Bricolage Grotesque for titles, Instrument Sans for the rest. The app carries both, so they work offline.
- The three layers above stay. Users can still change the theme, so components use the names, never fixed colours.

Not drawn yet: Trash, "Move to", a search that finds nothing, a sync problem, and tablets.

## 9. Growing towards Notion

| Order | Features |
|---|---|
| First | nested pages, favorites, trash, search, icon, cover, public sharing |
| Then | databases: table, board, list, gallery; properties, filter, sort, group |
| Then | calendar, timeline, map; relations, formulas; synced blocks; embeds |
| Later | comments, mentions, live cursors, page history, templates, import and export |

## 10. Milestones

Sizes are relative, not time estimates. Each ends with something you can use or decide on.

| # | Milestone | Size | Done means |
|---|---|---|---|
| 1 | **Foundation, frontend** (built 2026-12-28): repo, core, shell, design tokens, notes sample module, offline test | M | a module runs alone; a crash leaves the app usable; a forbidden import fails the build; the offline tests pass |
| 2 | **API, in its own repository:** sync, Google sign-in, permissions per workspace, database migrations | M | nobody can read or write another workspace's data; both projects pass the shared example cases; the offline tests here pass against it |
| 3 | **Editor and pages**, with public sharing | L | does everything the old app did, on Plate |
| 4 | **Offline and PWA** for real | M | installed on computer and phone; a day of offline notes syncs |
| 5 | **Themes** | S | a custom primary colour changes every screen, block and public page |
| 6 | **MCP server** | M | Claude finds, creates and suggests edits to your pages within granted access |
| 7 | **AI in the app** | M | suggestions, summaries and questions, with a spending cap |
| 8 | **Databases** | L | a tracker with 1,000 rows is smooth offline |
| 9 | **More Notion features**, and the separate-deploy test of 3.8 | L | picked from section 9 |

**The editor in milestone 3 now comes last,** after all the others (decided 2026-12-31). The rest of milestone 3 keeps its place. Moving old data waits for the editor.

**The move to the new design (section 8) and the four new features are not in this table.** In the app the design comes first. Where each feature fits in is in the order at the top of [next.md](next.md).

Before milestone 3 goes live, close the backend gaps: turn off `synchronize`, restrict CORS, limit sign-in attempts, hide the API docs, add a licence.

The new app replaced the old one on zention.netlify.app on 2026-12-29, at the owner's choice, before there is an API: it keeps notes on the device only. The old deploy (`598c6d9`) is still in Netlify and can be published again; its data stays in Convex and EdgeStore until the migration. `netlify.toml` holds the build settings. Netlify publishes by itself only from a branch named `develop`, which does not exist on GitHub, so a push to `main` only makes a preview until someone publishes it in Netlify. The API cannot run as part of the static Netlify site, so it keeps its own host (Render today) and is released separately.

## 11. Data migration (Decided: all data, later)

To plan separately. Known so far:

- **What moves:** pages with their nesting, icon, cover, trash and published state (Convex); accounts (Clerk); images (EdgeStore).
- **Content:** BlockNote JSON must be converted to Plate.
- **Accounts:** match old and new users by verified email. Sign-in is Google only, so check how many old users have no Google account with that address.
- **Shared links:** old `/preview/<id>` addresses should keep working or redirect.
- **Do not delete or shut down Convex, Clerk or EdgeStore until the migration is checked.** Between the launch and the migration, old notes are not visible in the new app.

## 12. Questions for the owner

Kept in [next.md](next.md).

## 13. Not verified

- Tested in Chrome on Windows only. **Not yet on a real Android phone**, nor installed as an app.
- Large amounts of data. All rows of a collection are held in memory; test with 1,000 or more before databases.
- Pages never opened on a device are not downloaded for offline use yet.
- Server-side editing of Plate's Yjs documents, which AI suggestions need.
- How a service worker should cache a separately deployed module.

## Sources

Checked 2026-12-28; package versions and licences from the npm registry.

- Plate: [Yjs](https://platejs.org/docs/yjs), [plugins](https://platejs.org/docs/plugin), [static rendering](https://platejs.org/docs/static), [Plate Plus licence](https://pro.platejs.org/docs/license)
- TanStack DB: [offline transactions](https://tanstack.com/db/latest/docs/guides/offline-transactions), [SQLite persistence](https://tanstack.com/db/latest/docs/guides/sqlite-persistence)
- MCP: [2026-07-28 changes](https://modelcontextprotocol.io/specification/2026-07-28/changelog), [authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- [Module Federation for Vite](https://github.com/module-federation/vite), [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)
