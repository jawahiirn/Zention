# Zention: start here

These documents are the project's **brain**. In any session, say **"check brain"** and Claude reads them before answering. Say **"add to the brain"** with whatever is on your mind, and Claude sorts it into the right document.

Last updated: 2027-01-02

**Where things stand:** the new Zention is live at https://zention.netlify.app. It takes notes and works offline, but it has no sync: notes stay in the browser they were written in. Sign-in with Google works on the live site. **The API** has a repository of its own and is online at https://zention-api.onrender.com. Sign-in, workspaces and syncing work there; the live app uses it only for sign-in. The app's syncing is built and switched off. **The design system, sign-in as its own module, the new screens, "a copy you hold", ideas in one place with their history, and pages with drawn covers and search are built and live (`main@cca2657`, published 2027-01-02). Sync still waits for the database backup.** The full editor comes last.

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
2. When the checks pass, it merges the branch into `main` and updates the live site. It does not wait for you.
3. It tells you what changed and what to look at. Aim: under 200 changed lines.

The full rules for agents are in [CLAUDE.md](../CLAUDE.md).

## Good to know

| What | Where |
|---|---|
| Code of the app | this repository, `jawahiirn/Zention`. Each small part gets its own branch from `main` |
| Code of the API | the public repository `jawahiirn/Zention-NestJs`, on this computer in `D:\Projects\Build\nestjs\zention-api`. The unfinished old backend, to copy useful parts from, is its branch `old-backend` |
| The API online | Render, free service `zention-api`. Its settings, such as the Google client id and the number of proxies, are under "Environment" there. **A push to `main` of the API goes live by itself.** The service `zention` beside it is the old backend |
| The API's database | Neon, free project `zention-api`. The other projects there are not used by the new API |
| Live site | Netlify, project `zention`. A push to `main` only makes a preview at https://main--zention.netlify.app, so agents publish it after merging. To make it live, open that deploy in Netlify and choose "Publish deploy" |
| Building `main` again in Netlify | open the newest `main` deploy, then Options, "Retry with latest branch commit". "Trigger deploy" fails: it looks for the old branch `develop`. Netlify may say that production deploys are paused for lack of credits: "Publish deploy" on a finished `main` deploy still worked on 2027-01-02 |
| Going back to the old app | in Netlify, publish the deploy `main@598c6d9` |
| Old notes, accounts and images | Convex, Clerk and EdgeStore. **Keep all three running** until the data is moved |
| Old Git branches | one backup file, `D:\Projects\Build\zention-old-branches.bundle` |
| How to run and test the app | [the main README](../README.md) |
