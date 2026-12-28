import { useLiveQuery } from "@tanstack/react-db";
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
  <div className="zen-problem" role="alert" contentEditable={false}>
    <strong>{title}</strong>
    <span>Everything else still works, and nothing you wrote was removed.</span>
    {detail && <code>{detail}</code>}
    {retry && <button type="button" className="zen-button" onClick={retry}>Try again</button>}
  </div>
);

/** Shows one module's page, whatever state that module is in. */
export function ModulePage({ id }: { id: string }) {
  const core = useCore();
  const state = useModules().find((m) => m.id === id);
  if (!state) return <Problem title="There is no such part of the app" />;
  if (state.status === "loading") return <p className="zen-muted">Loading {state.title}…</p>;
  if (state.status === "failed") return <Problem title={`${state.title} could not start`} detail={state.error} retry={() => void core.load(id)} />;
  const { Page, title } = state.def;
  if (!Page) return <Problem title={`${title} has no page`} />;
  return <Boundary key={id} label={title}><ModuleContext value={id}><Page /></ModuleContext></Boundary>;
}
