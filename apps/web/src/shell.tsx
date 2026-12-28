import { CoreProvider, ModulePage, useModules, useSyncStatus, type Core } from "@zention/core";
import { buttonVariants, cn } from "@zention/design";
import { NavLink, Navigate, Route, Routes, useParams } from "react-router";

export const Shell = ({ core }: { core: Core }) => (
  <CoreProvider core={core}>
    <div className="grid h-dvh grid-rows-[auto_1fr]">
      <Navigation />
      <main className="min-h-0">
        <Routes>
          <Route path="/:moduleId/*" element={<CurrentModule />} />
          <Route path="/" element={<Navigate to="/notes" replace />} />
        </Routes>
      </main>
    </div>
  </CoreProvider>
);

const CurrentModule = () => <ModulePage id={useParams().moduleId!} />;

function Navigation() {
  const modules = useModules();
  return (
    <nav className="flex items-center gap-2 border-b bg-muted px-4 py-2" aria-label="Main">
      <span className="mr-2 font-semibold">Zention</span>
      {modules.map((m) => (
        <NavLink key={m.id} to={`/${m.id}`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-foreground")}>
          {m.title}{m.status === "failed" && <small> (not working)</small>}
        </NavLink>
      ))}
      <Status />
    </nav>
  );
}

function Status() {
  const { deviceOnly, online, waiting, error } = useSyncStatus();
  const text = deviceOnly ? "Saved on this device only" : error ? "Sync problem, will retry" : !online ? `Offline${waiting ? `, ${waiting} to send` : ""}` : waiting ? `Sending ${waiting}` : "All changes synced";
  return <span className={cn("ml-auto text-sm text-muted-foreground", error && "text-destructive")} role="status" title={error ?? undefined}>{text}</span>;
}
