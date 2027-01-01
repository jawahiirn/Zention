import { PageRow } from "@zention/design";
import { SlidersHorizontal } from "lucide-react";
import { NavLink } from "react-router";
import { LookSettings } from "./look.tsx";
import { YourNotes } from "./your-notes.tsx";

export const SettingsLink = () => <PageRow link={<NavLink to="/settings" />} picture={<SlidersHorizontal aria-hidden="true" />}>Settings</PageRow>;

export const SettingsPage = () => (
  <div className="h-full overflow-auto">
    <div className="mx-auto grid max-w-[42.5rem] gap-8 p-4 pb-28 max-md:pt-1 sm:px-6 md:gap-9 md:pt-8 md:pb-8">
      <h1 className="text-3xl md:text-2xl">Settings</h1>
      <LookSettings />
      <YourNotes />
    </div>
  </div>
);
