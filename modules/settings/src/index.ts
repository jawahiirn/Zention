import { CORE_VERSION, defineModule } from "@zention/core";
import { SettingsLink, SettingsPage } from "./settings-page.tsx";

/** Choices and tools that belong to no page. They work without signing in. */
export default defineModule({
  id: "settings",
  title: "Settings",
  coreVersion: CORE_VERSION,
  routes: { "/settings": SettingsPage },
  NavItem: SettingsLink,
});
