import { CoreProvider, ModuleNavItems, ModulePage, ModuleRoute, useCore, useModules, useSyncStatus, type Core } from "@zention/core";
import { buttonVariants, cn } from "@zention/design";
import { NavLink, Navigate, Route, Routes, useParams } from "react-router";

export const Shell = ({ core }: { core: Core }) => (
  <CoreProvider core={core}>
    <Routes>
      {moduleRoutes(core, true)}
      <Route path="*" element={<Workspace />} />
    </Routes>
  </CoreProvider>
);

/** The addresses modules ask for, with or without the navigation around them. */
const moduleRoutes = (core: Core, whole: boolean) => core.sources().flatMap((s) => (s.addresses ?? [])
  .filter((a) => !!a.whole === whole)
  .map((a) => <Route key={a.path} path={a.path} element={<ModuleRoute id={s.id} path={a.path} />} />));

/** Everything with the navigation around it. */
const Workspace = () => (
  <div className="grid h-dvh grid-rows-[auto_1fr]">
    <Navigation />
    <main className="min-h-0">
      <Routes>
        {moduleRoutes(useCore(), false)}
        <Route path="/:moduleId/*" element={<CurrentModule />} />
        <Route path="/" element={<Navigate to="/notes" replace />} />
      </Routes>
    </main>
  </div>
);

const CurrentModule = () => <ModulePage id={useParams().moduleId!} />;

function Navigation() {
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
    </nav>
  );
}

function Status() {
  const { deviceOnly, online, waiting, refused, error } = useSyncStatus();
  const text = deviceOnly ? "Saved on this device only" : error ? "Sync problem, will retry" : !online ? `Offline${waiting ? `, ${waiting} to send` : ""}` : refused ? "Some changes were not saved to the server" : waiting ? `Sending ${waiting}` : "All changes synced";
  return <span className={cn("ml-auto text-xs text-muted-foreground", error && "text-destructive")} role="status" title={error ?? undefined}>{text}</span>;
}
