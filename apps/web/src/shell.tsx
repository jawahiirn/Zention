import { CoreProvider, ModuleNavItems, ModulePage, ModuleRoute, ModuleSidebars, useCore, useModules, useSyncStatus, type Core } from "@zention/core";
import { SaveStatus, buttonVariants, cn } from "@zention/design";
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

/** Everything with the navigation around it: the sidebar on the ground, the page on the sheet. */
const Workspace = () => (
  <div className="flex h-dvh flex-col bg-sidebar md:flex-row">
    <Sidebar />
    <main className="flex min-h-0 flex-1 flex-col bg-background md:mt-2 md:rounded-tl-xl">
      <div className="flex px-4 py-3 md:px-6"><Status /></div>
      <div className="min-h-0 flex-1">
        <Routes>
          {moduleRoutes(useCore(), false)}
          <Route path="/:moduleId/*" element={<CurrentModule />} />
          <Route path="/" element={<Navigate to="/notes" replace />} />
        </Routes>
      </div>
    </main>
  </div>
);

const CurrentModule = () => <ModulePage id={useParams().moduleId!} />;

/** The shell knows nothing of what a module lists here. */
function Sidebar() {
  const core = useCore();
  const modules = useModules().filter((m) => core.sources().find((s) => s.id === m.id)?.tab !== false);
  return (
    <nav className="flex max-h-[40vh] shrink-0 flex-col gap-4 overflow-auto px-3 py-4 md:max-h-none md:w-sidebar" aria-label="Main">
      <div className="flex flex-wrap items-center gap-1 px-2">
        <span className="mr-auto font-display text-lg font-bold">Zention</span>
        {modules.map((m) => (
          <NavLink key={m.id} to={`/${m.id}`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-foreground")}>
            {m.title}{m.status === "failed" && <small> (not working)</small>}
          </NavLink>
        ))}
      </div>
      <ModuleSidebars />
      <div className="mt-auto flex items-center gap-2"><ModuleNavItems /></div>
    </nav>
  );
}

function Status() {
  return <SaveStatus {...useSyncStatus()} />;
}
