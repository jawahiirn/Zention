import { useLiveQuery } from "@tanstack/react-db";
import { Alert, AlertDescription, AlertTitle, Button } from "@zention/design";
import { Component, createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import type { Core } from "./core.ts";
import type { OpenDoc } from "./data/docs.ts";
import type { Row } from "./data/merge.ts";

const CoreContext = createContext<Core | null>(null);
const ModuleContext = createContext<string | null>(null);

export const CoreProvider = ({ core, children }: { core: Core; children: ReactNode }) => <CoreContext value={core}>{children}</CoreContext>;

export function useCore(): Core {
  const core = useContext(CoreContext);
  if (!core) throw new Error("useCore must be used inside CoreProvider");
  return core;
}
export const useModules = () => { const c = useCore(); return useSyncExternalStore(c.subscribe, c.modules); };
export const useBlocks = () => { const c = useCore(); return useSyncExternalStore(c.subscribe, c.blocks); };
export const useSyncStatus = () => { const c = useCore(); return useSyncExternalStore(c.onSyncStatus, c.syncStatus); };

/** A collection that belongs to the module this component is part of. */
export function useCollection<T extends object>(name: string) {
  const core = useCore();
  const moduleId = useContext(ModuleContext);
  if (!moduleId) throw new Error("useCollection must be used inside a module");
  const store = useMemo(() => core.collectionFor(moduleId, name), [core, moduleId, name]);
  const { data, isReady } = useLiveQuery(store.rows);
  return { rows: (data ?? []) as unknown as (Row & Partial<T>)[], ready: isReady, write: store.write as (id: string, fields: Partial<T>) => Promise<void> };
}

/** Page text, ready once it is loaded from this device. */
export function useDoc(id: string): OpenDoc | null {
  const core = useCore();
  const [doc, setDoc] = useState<OpenDoc | null>(null);
  useEffect(() => {
    const opened = core.openDoc(id);
    let current = true;
    void opened.ready.then(() => { if (current) setDoc(opened); });
    return () => { current = false; setDoc(null); opened.release(); };
  }, [core, id]);
  return doc?.id === id ? doc : null;
}

type BoundaryProps = { label: string; children: ReactNode; inline?: boolean };

/** Keeps a crash inside the part that crashed, with a way to try again. */
export class Boundary extends Component<BoundaryProps, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: unknown) { return { error: error instanceof Error ? error : new Error(String(error)) }; }
  componentDidCatch(error: unknown) { console.error(`${this.props.label} crashed`, error); }
  render() {
    if (!this.state.error) return this.props.children;
    return <Problem title={`${this.props.label} stopped working`} detail={this.state.error.message} retry={() => this.setState({ error: null })} />;
  }
}

export const Problem = ({ title, detail, retry }: { title: string; detail?: string; retry?: () => void }) => (
  <Alert variant="destructive" className="m-4 w-auto" contentEditable={false}>
    <AlertTitle className="line-clamp-none">{title}</AlertTitle>
    <AlertDescription>
      <p>Everything else still works, and nothing you wrote was removed.</p>
      {detail && <code className="wrap-anywhere">{detail}</code>}
      {retry && <Button type="button" variant="outline" size="sm" className="text-foreground" onClick={retry}>Try again</Button>}
    </AlertDescription>
  </Alert>
);

/** Shows the screen a module has for one of its addresses, whatever state that module is in. */
export function ModuleRoute({ id, path }: { id: string; path: string }) {
  const core = useCore();
  const state = useModules().find((m) => m.id === id);
  if (!state || state.status === "loading") return <p className="m-4 text-muted-foreground">Loading…</p>;
  if (state.status === "failed") return <Problem title={`${state.title} could not start`} detail={state.error} retry={() => void core.load(id)} />;
  const View = state.def.routes?.[path];
  if (!View) return <Problem title={`${state.title} has no screen here`} />;
  return <Boundary key={path} label={state.title}><ModuleContext value={id}><View /></ModuleContext></Boundary>;
}

/** A piece each module may add to the app around the pages. One that fails leaves the others. */
const useParts = (part: "NavItem" | "Sidebar" | "BarAction" | "HeaderAction" | "BarItem" | "You") => useModules().map((m) => {
  const Part = m.status === "ready" ? m.def[part] : undefined;
  return Part && <Boundary key={m.id} label={m.title}><ModuleContext value={m.id}><Part /></ModuleContext></Boundary>;
});

/** What modules add to the navigation. */
export const ModuleNavItems = () => useParts("NavItem");
/** What modules add to the header, beside the app's name. */
export const ModuleHeaderActions = () => useParts("HeaderAction");
/** What modules add as places in the phone's bar. */
export const ModuleBarItems = () => useParts("BarItem");
/** What modules add to the phone's "You" screen. */
export const ModuleYouParts = () => useParts("You");
/** What modules add to the sidebar. */
export const ModuleSidebars = () => useParts("Sidebar");
/** What modules add to the phone's bar. */
export const ModuleBarActions = () => useParts("BarAction");

/** Shows one module's page, whatever state that module is in. */
export function ModulePage({ id }: { id: string }) {
  const core = useCore();
  const state = useModules().find((m) => m.id === id);
  if (!state) return <Problem title="There is no such part of the app" />;
  if (state.status === "loading") return <p className="m-4 text-muted-foreground">Loading {state.title}…</p>;
  if (state.status === "failed") return <Problem title={`${state.title} could not start`} detail={state.error} retry={() => void core.load(id)} />;
  const { Page, title } = state.def;
  if (!Page) return <Problem title={`${title} has no page`} />;
  return <Boundary key={id} label={title}><ModuleContext value={id}><Page /></ModuleContext></Boundary>;
}
