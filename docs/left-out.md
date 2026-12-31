# Left out

What we skipped on purpose, what does not work yet, and what nobody has checked.

## Does not work yet in the live app

| What | Comes with |
|---|---|
| Sign-in, and the same notes on every device | milestone 2 |
| Backup. **Clearing the browser's data deletes the notes** | "A copy you hold" in [next.md](next.md), then syncing |
| Getting a deleted note back. It is kept in the data, but there is no trash screen | milestone 3 |
| Pages inside pages, icons, covers, images, search | milestone 3 |
| Lists, to-dos, code, tables and the "/" menu in the editor | milestone 3 |
| Public sharing. Links from the old app no longer show their notes | milestone 3, and moving old data |
| A screen for changing the theme. The parts for it exist | milestone 5 |
| Notes from the old app | moving old data |

## Skipped on purpose

| What | Why |
|---|---|
| Passwords | Google sign-in only at first. Passwords need an email service |
| A guest role | a guest would see the whole workspace, until single pages can be shared |
| Emails for invitations | the inviter shares a link instead |
| Deploying each module separately | much more upkeep. To be tried with one module in milestone 9 |
| TanStack DB's own storage and offline queue | both lost data or stopped working in our tests. We use its live data only |
| Plate's paid components | their licence forbids sharing them in an open repository |

## Not checked yet

- The sign-in limit behind Netlify and Render. The API must be told how many proxies stand before it (`PROXIES`), and that number has to be found out there. Wrong, everyone shares one limit or people can avoid it.
- The app on a real Android phone. Only the cookie test page was tried there.
- Installing it as an app, and other browsers such as Edge or Safari.
- Large amounts of notes, 1,000 or more.
- Live connections on Render over many hours.
- The design system's new pieces on a real phone, with a screen reader and with "reduce motion". Before the phone bar is used, `index.html` needs `viewport-fit=cover`, or it cannot know the phone's safe area.

More technical ones are in section 13 of [plan.md](plan.md) and section 10 of [the contract](api/contract.md).

## Loose ends

- **A new version of the app shows only after every Zention tab is closed.** Reloading is not enough, and the app does not say that a new version is waiting. Seen on the preview on 2026-12-30.
- The old app's marketing page. It is in Git under the tag `release-1.1`, in `src/app/(marketing)`. See [next.md](next.md).
- **The old backend is down.** Its Render service `zention` puts every change to `main` online by itself, so it broke on 2026-12-29 when the new API replaced the old code there. The new code never started there (the service calls a script it does not have), so it did not touch the old database. The last working version can be put back from Render's list of deploys.
- The API has its own copy of `api/sync-cases.json`, in its `test` folder. When the cases change here, that copy must be replaced by hand.
- Of the 7 `server` cases in that file, 3 do not run yet: the ones for `clock_ahead`, `gone` and `would_loop`. They belong to parts that are not built.
- The API takes at most 100 KB per request, not the 1 MB of the contract. More is refused as `too_large`. Comes with "Refusals and limits".
- Workspaces deleted more than 30 days ago can no longer be restored, but they are not erased yet. See [next.md](next.md).
- The API does not look at the header `X-Zention-Contract` yet, and never answers `app_too_old`. Needed before there is a second version of the contract.
- Folders named `zention-profile-…` in the Windows Temp folder are left from tests and can be deleted.
