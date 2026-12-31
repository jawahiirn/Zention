import { PageRow } from "@zention/design";
import { SlidersHorizontal } from "lucide-react";
import { NavLink } from "react-router";
import { LookSettings } from "./look.tsx";
import { YourNotes } from "./your-notes.tsx";

export const SettingsLink = () => <PageRow link={<NavLink to="/settings" />} picture={<SlidersHorizontal aria-hidden="true" />}>Settings</PageRow>;

export const SettingsPage = () => (
  <div className="h-full overflow-auto">
    <div className="mx-auto grid max-w-xl gap-8 p-4 pb-28 sm:px-6 md:pb-8">
      <h1 className="text-3xl">Settings</h1>
      <LookSettings />
      <YourNotes />
    </div>
  </div>
);
