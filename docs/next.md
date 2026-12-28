# Next

In order. When something is finished, move it to [completed.md](completed.md).

## Now: the API (milestone 2)

In a **new repository**, an ordinary NestJS app. It must not copy the module structure of this one. It follows [the contract](api/contract.md).

**Waiting for the owner:** a yes to creating the repository. Proposed: private, on GitHub.

- [ ] Create the repository, with database migrations from the first day
- [ ] Google sign-in, with one cookie per device
- [ ] Workspaces, members and invitations
- [ ] Sync for rows, passing the cases in `api/sync-cases.json`
- [ ] Sync for page text
- [ ] Put it online on Render

**Done when** nobody can read or write another workspace's data, both projects pass the same sync cases, and this app's offline tests pass against the real API.

Useful parts of the old backend: Google sign-in, workspaces, roles, invitations. Not its passwords, tokens or guest role.

## Then: connect this app to it

The list is in section 8 of [the contract](api/contract.md). In short:

- [ ] Sign-in screen that says "Starting the server" while Render wakes up
- [ ] Workspaces in addresses and in the data on the device
- [ ] The final sync messages, clock rules and permanent delete
- [ ] Decide what happens to notes written on a device before sign-in. **This is new:** the app went live before the API, and the contract does not cover it
- [ ] Forward `/api/*` to the API in `netlify.toml`, above the rule for `/*`

## After that

| Milestone | In short |
|---|---|
| 3 | A full editor and nested pages, with public sharing. Everything the old app did |
| Move old data | All notes, accounts and images from Convex, Clerk and EdgeStore. Not planned in detail yet |
| 4 | Offline and installing, tested properly on a phone |
| 5 | Themes you can edit |
| 6 | Claude and other AIs can work with your notes (MCP) |
| 7 | AI inside the app |
| 8 | Databases: tables and boards |
| 9 | More from Notion |

Details of each: sections 10 and 11 of [plan.md](plan.md).

## Questions for the owner

1. **Custom blocks:** made by you in code, or by users inside the app too? Proposed: code first. Needed by milestone 3.
2. **Who is it for:** you and people you invite, or the public? Needed before the AI work, and before inviting strangers.
3. **AI:** which provider, and how much per month at most? Needed by milestone 7.
