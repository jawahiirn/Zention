import type { ModuleSource } from "@zention/core";
import type { AuthSetup } from "@zention/module-auth";

/** The only place that names modules. Each one is downloaded separately and can fail separately. */
export const modules = (signIn: AuthSetup | null): ModuleSource[] => [
  { id: "notes", title: "Pages", load: () => import("@zention/module-notes") },
  { id: "settings", title: "Settings", tab: false, addresses: [{ path: "/settings" }], load: () => import("@zention/module-settings") },
  // Without a client id there is no sign-in, and no way to its addresses.
  ...(signIn ? [{
    id: "auth",
    title: "Sign-in",
    tab: false,
    addresses: [{ path: "/login", whole: true }, { path: "/signup", whole: true }, { path: "/account" }],
    load: () => import("@zention/module-auth").then((m) => ({ default: m.authModule(signIn) })),
  }] : []),
];
