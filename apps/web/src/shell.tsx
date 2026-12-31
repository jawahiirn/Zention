import { CoreProvider, ModuleNavItems, ModulePage, ModuleRoute, useCore, useModules, useSyncStatus, type Core } from "@zention/core";
import { buttonVariants, cn } from "@zention/design";
import { NavLink, Navigate, Route, Routes, useParams } from "react-router";
import { AccountLink, AccountPage, type AccountSetup } from "./account/account-page.tsx";
import { LoginPage } from "./account/login-page.tsx";

export const Shell = ({ core, signIn }: { core: Core; signIn: AccountSetup | null }) => (
  <CoreProvider core={core}>
    <Routes>
      {signIn && <Route path="/login" element={<LoginPage {...signIn} />} />}
      {signIn && <Route path="/signup" element={<LoginPage {...signIn} isNew />} />}
      {moduleRoutes(core, true)}
      <Route path="*" element={<Workspace signIn={signIn} />} />
    </Routes>
  </CoreProvider>
);

/** The addresses modules ask for, with or without the navigation around them. */
const moduleRoutes = (core: Core, whole: boolean) => core.sources().flatMap((s) => (s.addresses ?? [])
  .filter((a) => !!a.whole === whole)
  .map((a) => <Route key={a.path} path={a.path} element={<ModuleRoute id={s.id} path={a.path} />} />));

/** Everything with the navigation around it. */
const Workspace = ({ signIn }: { signIn: AccountSetup | null }) => (
  <div className="grid h-dvh grid-rows-[auto_1fr]">
    <Navigation signIn={signIn} />
    <main className="min-h-0">
      <Routes>
        {signIn && <Route path="/account" element={<AccountPage account={signIn.account} />} />}
        {moduleRoutes(useCore(), false)}
        <Route path="/:moduleId/*" element={<CurrentModule />} />
        <Route path="/" element={<Navigate to="/notes" replace />} />
      </Routes>
    </main>
  </div>
);

const CurrentModule = () => <ModulePage id={useParams().moduleId!} />;

function Navigation({ signIn }: { signIn: AccountSetup | null }) {
  const core = useCore();
  const modules = useModules().filter((m) => core.sources().find((s) => s.id === m.id)?.tab !== false);
  return (
    <nav className="flex items-center gap-2 border-b bg-muted px-4 py-2" aria-label="Main">
      <span className="mr-2 font-semibold">Zention</span>
      {modules.map((m) => (
        <NavLink key={m.id} to={`/${m.id}`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-foreground")}>
          {m.title}{m.status === "failed" && <small> (not working)</small>}
        </NavLink>
      ))}
      <Status />
      <ModuleNavItems />
      {signIn && <AccountLink account={signIn.account} />}
    </nav>
  );
}

function Status() {
  const { deviceOnly, online, waiting, refused, error } = useSyncStatus();
  const text = deviceOnly ? "Saved on this device only" : error ? "Sync problem, will retry" : !online ? `Offline${waiting ? `, ${waiting} to send` : ""}` : refused ? "Some changes were not saved to the server" : waiting ? `Sending ${waiting}` : "All changes synced";
  return <span className={cn("ml-auto text-xs text-muted-foreground", error && "text-destructive")} role="status" title={error ?? undefined}>{text}</span>;
}
