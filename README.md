# Zention

A notes app that works offline, built from independent modules around one small core.
The direction and the reasons behind it are in [docs/plan.md](docs/plan.md).

## Run it

Needs Node 24 and pnpm.

```
pnpm install
pnpm dev          # the whole app on http://localhost:5180, plus the sync server
pnpm dev:notes    # the notes module alone on http://localhost:5181 (keep a sync server running to sync)
```

The service worker, which opens the app offline, exists only in a build: `pnpm build`, then `pnpm --filter @zention/web preview`.

## Where things are

| Folder | What it holds |
|---|---|
| `apps/web` | the shell: navigation and the list of modules |
| `packages/core` | data, sync, the module registry, actions and events |
| `packages/design` | design tokens, themes, shared components |
| `modules/*` | features; each depends only on core and design |
| `tools/sync-server` | development sync server. **It has no sign-in; never put it online** |

## Checks

```
pnpm build             # module boundaries, types, then the build
pnpm test              # unit tests
pnpm test:e2e          # offline and multi-device tests in Chrome
```

## Add a module

1. Create `modules/<id>` that depends only on `@zention/core` and `@zention/design`, with `src/index.ts` exporting `defineModule({...})`.
2. Add one line to `apps/web/src/modules.ts`.

Block and action names start with the module's id, for example `notes.idea`. Colours come from design tokens.
