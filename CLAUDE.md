# Zention

**At the start of a session, read `docs/README.md` and `docs/next.md`.** They say where the project stands and what comes next. Open the others when needed: `docs/completed.md`, `docs/left-out.md`, `docs/decisions.md`, `docs/ideas.md`, `docs/plan.md`, `docs/api/contract.md`.

## Keep the documents true

Update them in the same piece of work, without being asked:

| When | Do |
|---|---|
| something is finished | move it from `next.md` to `completed.md`, with the date and how it was checked |
| something is skipped, or found broken or untested | add it to `left-out.md`; remove it once solved |
| a decision is made or changed | add it to `decisions.md`; a change also gets a row with the reason, and `plan.md` or the contract is corrected |
| the owner mentions an idea | add it to `ideas.md`. Do not build it before they say so |
| the overall state changes | update the top of `docs/README.md` and its date |

Each fact has one home; link to it from elsewhere. Write short, plain sentences: the owner reads these. Never write secrets, email addresses or people's private data in them.

## Rules of the project

- The module architecture is for this front end only. **The API lives in its own repository and must not copy it.**
- Of our own packages, a module imports only `@zention/core` and `@zention/design`, never another module. Outside packages such as Plate are fine. `pnpm check:boundaries` enforces it.
- shadcn components go only in `packages/design`. Use theme colours, never fixed ones.
- Do not copy Plate Plus code; its licence forbids it.
- Never put `tools/sync-server` online: it has no sign-in.
- Do not shut down or change Convex, Clerk or EdgeStore. They hold the old app's data.
- The root `.env` holds old secrets. Do not print or commit it.
- Explain a new architecture to the owner in chat before building it.
- Ask before creating repositories or online services, publishing the live site, or deleting anything for good.

Before calling code finished: `pnpm build`, `pnpm test`, `pnpm test:e2e`.
