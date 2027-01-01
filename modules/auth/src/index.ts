import { CORE_VERSION, defineModule, type ModuleDef } from "@zention/core";
import { createElement } from "react";
import { AccountLink, AccountPage, AccountYou, WayIn, type AuthSetup } from "./account-page.tsx";
import { LoginPage } from "./login-page.tsx";

export type { AuthSetup };

/** Sign-in: its screens and its link. The session itself is the core's, since syncing needs it too. */
export const authModule = (setup: AuthSetup): ModuleDef => defineModule({
  id: "auth",
  title: "Sign-in",
  coreVersion: CORE_VERSION,
  routes: {
    "/login": () => createElement(LoginPage, setup),
    "/signup": () => createElement(LoginPage, { ...setup, isNew: true }),
    "/account": () => createElement(AccountPage, setup),
  },
  NavItem: AccountLink,
  HeaderAction: () => createElement(WayIn, setup),
  You: () => createElement(AccountYou, setup),
});
