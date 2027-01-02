import { CoreProvider, ModuleBarActions, ModuleBarItems, ModuleHeaderActions, ModuleNavItems, ModulePage, ModuleRoute, ModuleSidebars, ModuleYouParts, useCore, useModules, useSyncStatus, type Core } from "@zention/core";
import { Button, PhoneBar, PhoneBarItem, SaveStatus, buttonVariants, cn } from "@zention/design";
import { ChevronLeft, List, User } from "lucide-react";
import { useState } from "react";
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
 * Everything with the navigation around it: the header and the sidebar on the ground, the page on the sheet.
 * A phone shows one at a time: a module's first address is its list, anything else fills the screen.
 */
function Workspace() {
  const { pathname } = useLocation();
  const modules = useTabs();
  const [first, ...deeper] = pathname.split("/").filter(Boolean);
  const current = modules.find((m) => m.id === first);
  const onList = current !== undefined && !deeper.length;
  // A phone has the header on the two places the bar goes between: the list, and "You".
  const top = onList || first === "you";
  // The bar stays on a module's own screens too. Elsewhere, such as Settings, there is only the way back.
  const bar = top || current !== undefined;
  // Between a phone and a desktop the sidebar is folded away. Going anywhere folds it again.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  return (
    <div className="group/app flex h-dvh flex-col bg-sidebar">
      {/* "You" on a phone is a plain sheet from the top, not the ground. */}
      <header data-slot={first === "you" ? undefined : "ground"} className={cn("flex h-14 shrink-0 items-center gap-4 px-4", first === "you" && "bg-background", !top && "max-md:hidden")}>
        <Button variant="ghost" size="sm" className="-ml-2 hidden md:max-lg:inline-flex" aria-expanded={open} onClick={() => setOpenOn(open ? null : pathname)}>Menu</Button>
        {/* As wide as the sidebar, so that what follows starts where the sheet does. */}
        <div className="flex items-center gap-2 pl-1 lg:w-64">
          <img src="/icon.svg" alt="" className="size-6.5 rounded-sm" />
          <span className="font-display text-lg font-bold">Zention</span>
        </div>
        <ModuleHeaderActions />
        <Status className="ml-auto" />
      </header>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
      <Sidebar modules={modules} className={cn(!onList && "max-md:hidden", "max-md:animate-in max-md:fade-in-0 max-md:duration-fill", open ? "md:max-lg:fixed md:max-lg:top-14 md:max-lg:bottom-0 md:max-lg:left-0 md:max-lg:z-30 md:max-lg:bg-sidebar md:max-lg:shadow-float" : "md:max-lg:hidden")} />
      {/* A press beside the open sidebar folds it. The button under it does the same for a keyboard. */}
      {open && <div className="fixed inset-x-0 top-14 bottom-0 z-20 hidden md:max-lg:block" aria-hidden="true" onClick={() => setOpenOn(null)} />}
      <main className={cn("flex min-h-0 flex-col md:flex-1 md:rounded-tl-xl md:bg-background", onList ? "max-md:order-first" : "flex-1 bg-background")}>
        {/* On a phone a page fills the screen, with the way back in the header's place. */}
        {!top && (
          <div className="flex h-14 shrink-0 items-center gap-3 px-4 md:hidden">
            <Link to={current ? `/${current.id}` : "/you"} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-ml-2")}><ChevronLeft className="size-5.5" aria-hidden="true" />{current?.title ?? "You"}</Link>
            {/* Only an open page says it here. The room at the right is for its menu. */}
            <Status brief className="mr-12 ml-auto hidden group-has-[[data-page-open]]/app:inline-flex" />
          </div>
        )}
        {/* Still there under a phone's list, so that what a module shows over the screen stays. */}
        <div className={cn("min-h-0 flex-1", onList && "max-md:h-0 max-md:flex-none max-md:overflow-hidden", bar && !top && "max-md:*:pb-28")}>
          <Routes>
            {moduleRoutes(useCore(), false)}
            <Route path="/you" element={<You />} />
            <Route path="/:moduleId/*" element={<CurrentModule />} />
            <Route path="/" element={<Navigate to="/notes" replace />} />
          </Routes>
        </div>
      </main>
      </div>
      {/* On a phone's list the bar stands on the ground, so it takes the ground's colours. */}
      {bar && (
        <div data-slot={onList ? "ground" : undefined} className="contents">
        <PhoneBar>
          {modules.map((m) => <PhoneBarItem key={m.id} asChild><NavLink to={`/${m.id}`} end aria-label={m.title}><List aria-hidden="true" /></NavLink></PhoneBarItem>)}
          <ModuleBarItems />
          <PhoneBarItem asChild><NavLink to="/you" aria-label="You"><User aria-hidden="true" /></NavLink></PhoneBarItem>
          <ModuleBarActions />
        </PhoneBar>
        </div>
      )}
    </div>
  );
}

const CurrentModule = () => <ModulePage id={useParams().moduleId!} />;

/** A phone's place for what a desktop has at the bottom of the sidebar. */
const You = () => (
  <div className="h-full overflow-auto max-md:animate-in max-md:fade-in-0 max-md:duration-fill">
    <div className="mx-auto grid max-w-xl gap-6 p-4 pb-28 sm:px-6">
      <h1 className="text-3xl">You</h1>
      <ModuleYouParts />
      {/* Between who is signed in and the list of devices. */}
      <div className="order-1 flex flex-col-reverse gap-1 [&_[data-slot=page-row]]:after:pr-2 [&_[data-slot=page-row]]:after:text-xl [&_[data-slot=page-row]]:after:text-muted-foreground [&_[data-slot=page-row]]:after:content-['›']"><ModuleNavItems /></div>
    </div>
  </div>
);

/** The modules with a place of their own to go to. */
function useTabs() {
  const core = useCore();
  return useModules().filter((m) => core.sources().find((s) => s.id === m.id)?.tab !== false);
}

/** The shell knows nothing of what a module lists here. */
function Sidebar({ modules, className }: { modules: ReturnType<typeof useTabs>; className?: string }) {
  return (
    <nav data-slot="ground" className={cn("flex min-h-0 flex-1 flex-col gap-5 overflow-auto px-3 pt-3 pb-4 max-md:pb-28 md:w-sidebar md:flex-none", className)} aria-label="Sidebar">
      {/* A phone's list is named for what it lists. */}
      <h1 className="px-2 text-3xl md:hidden">{modules[0]?.title}</h1>
      {/* One module needs no tab: its own list is the sidebar. */}
      {modules.length > 1 && (
        <div className="flex flex-wrap gap-2 max-md:hidden">
          {modules.map((m) => (
            <NavLink key={m.id} to={`/${m.id}`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-foreground")}>
              {m.title}{m.status === "failed" && <small> (not working)</small>}
            </NavLink>
          ))}
        </div>
      )}
      <ModuleSidebars />
      <div className="mt-auto flex flex-col gap-0.5 group-has-[[data-no-pages]]/app:group-has-[[data-way-in]]/app:hidden max-md:hidden"><ModuleNavItems /></div>
    </nav>
  );
}

function Status(props: { className?: string; brief?: boolean }) {
  return <SaveStatus {...useSyncStatus()} {...props} />;
}
