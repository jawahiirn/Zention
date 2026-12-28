import { CoreProvider, ModulePage, useModules, useSyncStatus, type Core } from "@zention/core";
import { NavLink, Navigate, Route, Routes, useParams } from "react-router";

export const Shell = ({ core }: { core: Core }) => (
  <CoreProvider core={core}>
    <div className="shell">
      <Navigation />
      <main className="shell-main">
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
    <nav className="shell-nav" aria-label="Main">
      <span className="shell-name">Zention</span>
      {modules.map((m) => (
        <NavLink key={m.id} to={`/${m.id}`} className="shell-link">
          {m.title}{m.status === "failed" && <small> (not working)</small>}
        </NavLink>
      ))}
      <Status />
    </nav>
  );
}

function Status() {
  const { online, waiting, error } = useSyncStatus();
  const text = error ? "Sync problem, will retry" : !online ? `Offline${waiting ? `, ${waiting} to send` : ""}` : waiting ? `Sending ${waiting}` : "All changes synced";
  return <span className="shell-status" role="status" data-state={error ? "error" : online ? "online" : "offline"} title={error ?? undefined}>{text}</span>;
}
