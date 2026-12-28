# Zention: start here

Last updated: 2026-12-29

**Where things stand:** the new Zention is live at https://zention.netlify.app. It takes notes and works offline, but it has no sign-in and no sync: notes stay in the browser they were written in. **Next is the API**, in a new repository of its own.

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

## Good to know

| What | Where |
|---|---|
| Code of the app | this repository, `jawahiirn/Zention`. `main` and `new-zention` are kept the same; work happens on `new-zention` |
| Code of the API | does not exist yet. The unfinished old backend, to copy useful parts from, is in `D:\Projects\Build\nestjs\Zention` |
| Live site | Netlify, project `zention`. A push to `main` only makes a preview at https://main--zention.netlify.app. To make it live, open that deploy in Netlify and choose "Publish deploy" |
| Going back to the old app | in Netlify, publish the deploy `main@598c6d9` |
| Old notes, accounts and images | Convex, Clerk and EdgeStore. **Keep all three running** until the data is moved |
| Old Git branches | one backup file, `D:\Projects\Build\zention-old-branches.bundle` |
| How to run and test the app | [the main README](../README.md) |
