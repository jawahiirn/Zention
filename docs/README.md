# Zention: start here

These documents are the project's **brain**. In any session, say **"check brain"** and Claude reads them before answering. Say **"add to the brain"** with whatever is on your mind, and Claude sorts it into the right document.

Last updated: 2026-12-29

**Where things stand:** the new Zention is live at https://zention.netlify.app. It takes notes and works offline, but it has no sync, and its sign-in is built but hidden until the API is online: notes stay in the browser they were written in. **The API has been started** in a repository of its own: sign-in and workspaces work there, but it is not online. The app uses it only for sign-in. It can receive changes to rows; next is sending them to devices.

## Which document to open

| I want to | Open |
|---|---|
| see what is finished | [completed.md](completed.md) |
| see what to do next | [next.md](next.md) |
| add a plan or an idea | [ideas.md](ideas.md) |
| see what we skipped, and what does not work yet | [left-out.md](left-out.md) |
| see what we decided, and what we changed our minds about | [decisions.md](decisions.md) |

Two longer ones hold the detail:

- [plan.md](plan.md): goals, architecture, all milestones
- [api/contract.md](api/contract.md): what the app and the API say to each other

## How work gets done

1. An agent takes **one tiny part** from [next.md](next.md) and works on its own branch.
2. It pushes the branch and tells you what to look at. Aim: under 200 changed lines.
3. You review it, then merge it or ask for changes. Only you decide what goes into `main`.

The full rules for agents are in [CLAUDE.md](../CLAUDE.md).

## Good to know

| What | Where |
|---|---|
| Code of the app | this repository, `jawahiirn/Zention`. Each small part gets its own branch from `main` |
| Code of the API | the public repository `jawahiirn/Zention-NestJs`, on this computer in `D:\Projects\Build\nestjs\zention-api`. The unfinished old backend, to copy useful parts from, is its branch `old-backend` |
| Live site | Netlify, project `zention`. A push to `main` only makes a preview at https://main--zention.netlify.app. To make it live, open that deploy in Netlify and choose "Publish deploy" |
| Going back to the old app | in Netlify, publish the deploy `main@598c6d9` |
| Old notes, accounts and images | Convex, Clerk and EdgeStore. **Keep all three running** until the data is moved |
| Old Git branches | one backup file, `D:\Projects\Build\zention-old-branches.bundle` |
| How to run and test the app | [the main README](../README.md) |
