# Zention

**At the start of a session, read `docs/README.md` and `docs/next.md`.** They say where the project stands and what comes next. Open the others when needed: `docs/completed.md`, `docs/left-out.md`, `docs/decisions.md`, `docs/ideas.md`, `docs/plan.md`, `docs/api/contract.md`.

## Work in tiny parts

The owner reviews all code and wants each review to be quick. This applies to every agent and in every repository of the project.

1. **One part, one branch, one purpose.** Take one unticked part from `docs/next.md`. Start its branch from the latest `main`, with a name that says what it does, such as `feat/trash-screen` or `fix/quote-button`.
2. **Keep it small:** aim for under 200 changed lines, tests included. Lock files and generated code do not count, but say they are there. If it grows past that, stop, split it, and write the new parts in `docs/next.md`.
3. **Nothing extra.** No clean-up, renaming or fixes outside the part. Write those down as new parts.
4. **Each part works by itself:** the checks pass, and merging it alone breaks nothing. Unfinished features stay out of sight in the app.
5. **Push the branch and stop.** Never push to `main` or merge; the owner does that or asks for it.
6. A part that needs another one waits until that one is merged. Parts worked on at the same time must not touch the same code.

Finish with a short note to the owner: the link to compare the branch with `main`, what it does in one or two sentences, the number of changed lines, which file to read first, how it was checked, and anything they should decide.

## Keep the documents true

Update them in the same branch as the work, without being asked. Change only the lines about your part, so branches do not clash:

| When | Do |
|---|---|
| a part is finished | tick it in `next.md` and add it to `completed.md`, with the date and how it was checked |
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
- Ask before creating repositories or online services, merging, publishing the live site, or deleting anything for good.

Before calling code finished: `pnpm build`, `pnpm test`, `pnpm test:e2e`.
