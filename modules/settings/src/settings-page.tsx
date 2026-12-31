import { PageRow } from "@zention/design";
import { NavLink } from "react-router";
import { YourNotes } from "./your-notes.tsx";

export const SettingsLink = () => <PageRow link={<NavLink to="/settings" />}>Settings</PageRow>;

export const SettingsPage = () => (
  <div className="h-full overflow-auto">
    <div className="mx-auto grid max-w-xl gap-8 p-4 sm:px-6">
      <h1 className="text-3xl">Settings</h1>
      <YourNotes />
    </div>
  </div>
);
