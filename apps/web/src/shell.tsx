import { CoreProvider, ModuleBarActions, ModuleNavItems, ModulePage, ModuleRoute, ModuleSidebars, useCore, useModules, useSyncStatus, type Core } from "@zention/core";
import { PhoneBar, PhoneBarItem, SaveStatus, buttonVariants, cn } from "@zention/design";
import { Link, NavLink, Navigate, Route, Routes, useLocation, useParams } from "react-router";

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

/**
 * Everything with the navigation around it: the sidebar on the ground, the page on the sheet.
 * A phone shows one at a time: a module's first address is its list, anything else fills the screen.
 */
function Workspace() {
  const { pathname } = useLocation();
  const modules = useTabs();
  const [first, ...deeper] = pathname.split("/").filter(Boolean);
  const current = modules.find((m) => m.id === first);
  const onList = current !== undefined && !deeper.length;
  return (
    <div className="flex h-dvh flex-col bg-sidebar md:flex-row">
      <Sidebar modules={modules} className={cn(!onList && "max-md:hidden")} />
      <main className={cn("flex min-h-0 flex-col md:mt-2 md:flex-1 md:rounded-tl-xl md:bg-background", onList ? "max-md:order-first" : "flex-1 bg-background")}>
        <div className="flex items-center gap-3 px-4 py-3 md:px-6">
          {!onList && <Link to={current ? `/${current.id}` : "/"} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-ml-2 md:hidden")}>‹ {current?.title ?? "Back"}</Link>}
          <Status />
        </div>
        {/* Still there under a phone's list, so that what a module shows over the screen stays. */}
        <div className={cn("min-h-0 flex-1", onList && "max-md:h-0 max-md:flex-none max-md:overflow-hidden")}>
          <Routes>
            {moduleRoutes(useCore(), false)}
            <Route path="/:moduleId/*" element={<CurrentModule />} />
            <Route path="/" element={<Navigate to="/notes" replace />} />
          </Routes>
        </div>
      </main>
      {onList && (
        <PhoneBar>
          {modules.map((m) => <PhoneBarItem key={m.id} asChild><NavLink to={`/${m.id}`}>{m.title}</NavLink></PhoneBarItem>)}
          <ModuleBarActions />
        </PhoneBar>
      )}
    </div>
  );
}

const CurrentModule = () => <ModulePage id={useParams().moduleId!} />;

/** The modules with a place of their own to go to. */
function useTabs() {
  const core = useCore();
  return useModules().filter((m) => core.sources().find((s) => s.id === m.id)?.tab !== false);
}

/** The shell knows nothing of what a module lists here. */
function Sidebar({ modules, className }: { modules: ReturnType<typeof useTabs>; className?: string }) {
  return (
    <nav className={cn("flex min-h-0 flex-1 flex-col gap-4 overflow-auto px-3 py-4 max-md:pb-28 md:w-sidebar md:flex-none", className)} aria-label="Sidebar">
      <div className="flex flex-wrap items-center gap-1 px-2">
        <span className="mr-auto font-display text-lg font-bold">Zention</span>
        {modules.map((m) => (
          <NavLink key={m.id} to={`/${m.id}`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "max-md:hidden aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-foreground")}>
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
