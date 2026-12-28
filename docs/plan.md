# Zention: plan for the new application

Written 2026-12-28. Replaces `D:\Projects\Build\zention-plan\plan.md`.

Lines marked **Decided** come from the owner. Lines marked **Proposed** are recommendations still open to change. Nothing here has been built yet.

## 1. Where we start

The live app (`origin/main`, zention.netlify.app) is a small part of Notion:

- a BlockNote rich text editor, nested pages, icon, cover, trash and search
- public sharing through a preview link

It runs on Convex, Clerk and EdgeStore. The unfinished rewrite (the old `fixing-security-issues` branch plus the NestJS backend repo) adds sign-in, workspaces, roles and invites, but has no pages or editor.

### Where the work happens (Decided)

- The new app is built in this repository (`jawahiirn/Zention`), on the branch `new-zention`, created from `main`. It holds both frontend and backend.
- Only what is useful is copied over from the old code.
- When the first version is ready (milestone 3), `new-zention` is merged into `main` and deployed to zention.netlify.app. Until then `main` stays as the live app.
- Existing data is migrated later, as its own piece of work (section 11).

## 2. Goals (Decided)

1. **Own editor** built on Plate, with custom blocks and features, free of BlockNote's licence limits.
2. **Independent modules** around one core. Each module runs with only the core. Modules never talk to each other, so one failing does not stop the rest.
3. **Installable and offline** (PWA), exploring TanStack DB.
4. **AI features with MCP**, to manage ideas and work on them together with AIs.
5. **Closer to Notion**, beyond the editor of today.
6. **Theming and a design system** users control: primary colour, theme colours and more.

## 3. Architecture (Approved 2026-12-28)

### 3.1 The recommendation

**One repository, many modules, one core. Build modules to be separable from day one, but deploy them together until a module has a reason to be separate.**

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
                             HTTPS + WebSocket
                                     |
        apps/api (NestJS: the same modules, the same rules)
        apps/mcp entry point (same code, can run as its own process)
                                     |
                        Postgres  +  file storage
```

### 3.3 Repository layout

```
apps/
  web/          shell (Vite + React)
  api/          NestJS; hosts the server half of each module
packages/
  core/         client core
  core-server/  server core
  design/       tokens and shared components
  contracts/    module and action types, shared by web and api
modules/
  editor/   web/  server/  contract.ts  dev/
  databases/ ...
```

`dev/` holds a tiny host page: core plus this one module with sample data. `pnpm dev --filter editor` runs the editor alone. That is the test of "only needs the core".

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

1. **A module imports only core, design and contracts.** A lint rule fails the build otherwise.
2. **A module owns its data.** Server modules do not read each other's tables. They refer to things by id.
3. **Modules meet only through core**, in three ways:
   - **Registry:** databases registers a "table" block; the editor displays it without knowing what a database is.
   - **Events:** "page deleted" is announced; whoever cares reacts. On the server, events are saved to a table first (an outbox), so a failed listener can retry.
   - **Actions:** a named operation anyone can request by name. If the module is missing, the caller gets "unavailable", not a crash.
4. **Every place a module appears has its own error boundary** with a retry, including each block in a page. These catch rendering errors only, so modules must handle their own async errors.
5. **An unknown or failed block shows a placeholder and its data is kept.**
6. **Keep core small.** If core breaks, everything breaks. Something goes into core only when two modules need it.

### 3.6 Actions: one definition for buttons, AI and MCP

This is the most valuable piece of the design, because it joins goals 2 and 4.

```ts
defineAction({
  name: "pages.create",
  description: "Create a page in a workspace",
  input: z.object({ workspaceId: z.string(), title: z.string() }),
  access: "write",
  run: ...
});
```

The same action is used by the interface, by the in-app AI as a tool, and by the MCP server as a tool. Permission checks live in one place. A new module becomes usable by AI as soon as it registers its actions.

### 3.7 Backend

**A modular NestJS application, not separate micro-services.** Same module names and rules as the frontend.

- Real micro-services would add networking, several deploys and cross-service failures, and on free hosting each service sleeps separately.
- Because modules own their tables and use events, any one can later be moved to its own service.
- **First candidates to split out:** AI and MCP (slow, costly, should not slow page saving) and live sync (long-lived connections).
- A crash of the process takes down all modules in it. Accept this at first; devices keep working offline.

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
| Backend | NestJS + Postgres (Proposed) | reuse sign-in, workspaces, roles and invites from the rewrite |
| Files | Cloudflare R2 (Proposed) | |
| Public pages | HTML rendered by the API (Proposed) | Plate has a server-safe static renderer; gives fast pages and link previews |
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

Phase 1 matches today's app and basic Notion writing: text, headings, lists, to-do, toggle, quote, callout, code, divider, simple table, image, slash menu, drag handle, markdown shortcuts, page links.

**Custom block kit:** a block is one folder with its data shape, editing view, static view (for public pages and export), plain-text form (for search and AI) and offline fallback. Every built-in block uses the same kit, so custom blocks are never second class.

Old BlockNote pages need a converter to Plate (section 11).

## 7. AI and MCP

**Zention as an MCP server (first).** Connect Claude or another MCP client to your workspace: search, read, create pages, add to a page, organise ideas. Tools are the actions of 3.6.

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
2. **Meaning:** `surface`, `text`, `border`, `accent`, `danger`, worked out from base for light and dark.
3. **Component:** `button-bg`, `sidebar-bg`, `callout-bg`, pointing at layer 2.

- Modules may use only layers 2 and 3. A lint rule rejects fixed colours. Without this, theming breaks with each new module.
- Shades are generated from the chosen colour, with a contrast check and warning.
- Presets, live theme editor, import and export as a file.
- Themes per user, optionally a workspace default. Fonts also per page.
- The public page uses the author's theme, which makes sharing more distinctive than Notion.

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
| 2 | **Foundation, backend:** NestJS API with the sync rules from `tools/sync-server`, sign-in moved over, permissions per workspace, database migrations | M | nobody can read or write another workspace's data; the same offline tests pass against it |
| 3 | **Editor and pages**, with public sharing | L | does everything the live app does, on Plate; you can switch to it |
| 4 | **Offline and PWA** for real | M | installed on computer and phone; a day of offline notes syncs |
| 5 | **Themes** | S | a custom primary colour changes every screen, block and public page |
| 6 | **MCP server** | M | Claude finds, creates and suggests edits to your pages within granted access |
| 7 | **AI in the app** | M | suggestions, summaries and questions, with a spending cap |
| 8 | **Databases** | L | a tracker with 1,000 rows is smooth offline |
| 9 | **More Notion features**, and the separate-deploy test of 3.8 | L | picked from section 9 |

Before milestone 3 goes live, close the backend gaps: turn off `synchronize`, restrict CORS, limit sign-in attempts, hide the API docs, add a licence.

The live app stays up until milestone 3 replaces it. The API cannot run as part of the static Netlify site, so it keeps its own host (Render today). Netlify's build settings must change in the same step as the merge, because the site moves from Next.js at the root to `apps/web`.

## 11. Data migration (Decided: all data, later)

To plan separately. Known so far:

- **What moves:** pages with their nesting, icon, cover, trash and published state (Convex); accounts (Clerk); images (EdgeStore).
- **Content:** BlockNote JSON must be converted to Plate.
- **Accounts:** match old and new users by verified email.
- **Shared links:** old `/preview/<id>` addresses should keep working or redirect.
- **Do not delete or shut down Convex, Clerk or EdgeStore until the migration is checked.** Between the launch and the migration, old notes are not visible in the new app. Either migrate before launch, or keep the old app reachable at another address.

## 12. Questions for the owner

1. **Custom blocks:** built by you in code, or also created by users inside the app? Proposed: code first.
2. **Just you and invited people, or open to the public?** This changes the AI budget, limits and security work.
3. **Which AI provider and what monthly limit?**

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
