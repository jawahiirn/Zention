# Zention

A notes app that works offline, built from independent modules around one small core.
**Where the project stands and what comes next: [docs/README.md](docs/README.md).** The long-term plan is in [docs/plan.md](docs/plan.md).

## Run it

Needs Node 24 and pnpm.

```
pnpm install
pnpm dev          # the whole app on http://localhost:5180, plus the sync server
pnpm dev:notes    # the notes module alone on http://localhost:5181 (keep a sync server running to sync)
```

A build made without `VITE_API_URL` contacts no server and keeps everything on the device. That is what is online until the API exists.

The service worker, which opens the app offline, exists only in a build: `pnpm build`, then `pnpm --filter @zention/web preview`.

## Where things are

| Folder | What it holds |
|---|---|
| `apps/web` | the shell: navigation and the list of modules |
| `packages/core` | data, sync, the module registry, actions and events |
| `packages/design` | design tokens, themes, shadcn components |
| `modules/*` | features; each depends only on core and design |
| `tools/sync-server` | stand-in for the API in development and tests. **It has no sign-in; never put it online** |

This repository is the frontend only. The API is a separate project.

## Checks

```
pnpm build             # module boundaries, types, then the build
pnpm test              # unit tests
pnpm test:e2e          # offline and multi-device tests in Chrome
```

## Add a module

1. Create `modules/<id>` that depends only on `@zention/core` and `@zention/design`, with `src/index.ts` exporting `defineModule({...})`.
2. Add one line to `apps/web/src/modules.ts`.

Block and action names start with the module's id, for example `notes.idea`. Use theme colours only, such as `bg-primary`; the build rejects fixed ones.

## Add a shared component

Components come from [shadcn](https://ui.shadcn.com) and live only in `packages/design`:

```
cd packages/design
pnpm dlx shadcn add dialog
```

Then export it from `src/index.ts`. Replace any `text-white` with a theme colour, as the fixed ones are removed.
