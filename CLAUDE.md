# Zention

## The brain

**"The brain" means the documents in `docs/` of this repository** (on the owner's computer: `D:\Projects\Build\nextjs\zention\docs`). It is the shared memory of all sessions, for this app and for the API.

**At the start of a session, read `docs/README.md` and `docs/next.md`.**

**When the owner says "check brain"**, or anything like it ("check the brain", "look in the docs"), do this at once, before answering or asking:

1. Read `docs/README.md`, `docs/next.md`, `docs/decisions.md` and `docs/ideas.md` again, even if you read them earlier. Another session may have changed them.
2. Run `git fetch` and `git branch -a --no-merged main`. If a branch not merged yet changes `docs/`, read its version too and say which branch it is.
3. Open the others if the question needs them: `docs/completed.md`, `docs/left-out.md`, `docs/plan.md`, `docs/api/contract.md`.
4. Answer the question from them. With no question, say in a few lines where things stand, what is next, and what needs the owner.

If the brain and the code disagree, trust the code, say so, and correct the brain.

## Work in tiny parts

The owner reads the code and wants each part to be quick to read. This applies to every agent and in every repository of the project.

1. **One part, one branch, one purpose.** Take one unticked part from `docs/next.md`. Start its branch from the latest `main`, with a name that says what it does, such as `feat/trash-screen` or `fix/quote-button`.
2. **Keep it small:** aim for under 200 changed lines, tests included. Lock files and generated code do not count, but say they are there. If it grows past that, stop, split it, and write the new parts in `docs/next.md`.
3. **Nothing extra.** No clean-up, renaming or fixes outside the part. Write those down as new parts.
4. **Each part works by itself:** the checks pass, and merging it alone breaks nothing. Unfinished features stay out of sight in the app.
5. **Get it into `main` yourself. Do not wait for the owner.** Push the branch. Merge the latest `origin/main` into it and run the checks on the result. If they pass, merge it into `main` and push (from a worktree: `git push origin HEAD:main`). If a check fails or you are not sure how to settle a clash, do not merge: say what is wrong.
6. **Then update what is live.** A push to `main` of the API goes live by itself. For a change to the app's code, publish the newest `main` deploy in Netlify (see "Good to know" in `docs/README.md`) and check the live site. If you cannot, say so.
7. A part that needs another one waits until that one is merged. Parts worked on at the same time must not touch the same code.

Finish with a short note to the owner: the link to the change, what it does in one or two sentences, the number of changed lines, which file to read first, how it was checked, whether it is merged and live, and anything they should decide.

## Updating the brain

**Do it without being asked** when work is finished or something is decided, in the same branch as the work. "Update the brain" or "add to the brain" means: sort what the owner said with this table, on a branch of its own.

| What it is | Where it goes |
|---|---|
| a wish for later, or something not yet agreed ("one day", "I want to build a …") | `ideas.md`. Do not build it, and do not add it to `next.md`, before the owner says so |
| a choice about how something is built or behaves ("use …", "I want sign-in to …") | `decisions.md`. Then correct what it changes: `plan.md`, the contract, the parts in `next.md` |
| a change to an earlier decision | also a row under "What we changed our minds about", with the reason |
| agreed work | `next.md`, as tiny parts, in the order they must be built |
| a finished part | tick it in `next.md`, and add it to `completed.md` with the date and how it was checked |
| something skipped, broken or untested | `left-out.md`. Remove it once solved |
| how the app and the API talk to each other | `api/contract.md`. Only the owner decides changes to it |
| a new overall state, address or place | the top of `docs/README.md`, and its date |
| how agents should work | this file |

**How to decide:**

- One message often holds several points. Sort each one by itself.
- One point can touch several documents. Example: "short-lived tokens" is a decision, changes the contract, and replaces parts in `next.md`.
- An idea can already matter to current work. Example: a mobile app is an idea, but "do not sign out my other devices" shapes the sign-in being built now. Put the idea in `ideas.md` and the requirement in `next.md`.
- Search the brain first. Change the existing entry; do not add a second one. Each fact has one home; link to it from elsewhere.
- If it goes against an earlier decision, say so. The owner's newest word wins, and the change gets its row.
- Not sure if it is an idea or a decision? Put it in `ideas.md` and say so.
- Mark what the owner decided apart from what you propose.

Afterwards, tell the owner in a line or two what went where.

**Writing:** short, plain sentences, since the owner reads these. Change only the lines about your part, so branches do not clash. Never write secrets, email addresses or people's private data.

## Rules of the project

- The module architecture is for this front end only. **The API lives in its own repository and must not copy it.**
- Of our own packages, a module imports only `@zention/core` and `@zention/design`, never another module. Outside packages such as Plate are fine. `pnpm check:boundaries` enforces it.
- shadcn components go only in `packages/design`. Use theme colours, never fixed ones.
- Do not copy Plate Plus code; its licence forbids it.
- Never put `tools/sync-server` online: it has no sign-in.
- Do not shut down or change Convex, Clerk or EdgeStore. They hold the old app's data.
- The root `.env` holds old secrets. Do not print or commit it.
- Explain a new architecture to the owner in chat before building it.
- Ask before creating repositories or online services, or deleting anything for good.

Before calling code finished: `pnpm build`, `pnpm test`, `pnpm test:e2e`.
