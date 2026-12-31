import { openData, type CollectionDef, type Data, type DataStore } from "./data/data.ts";
import type { Server } from "./data/server.ts";
import { CORE_VERSION, type ActionDef, type BlockDef, type ModuleDef, type ModuleSource } from "./module.ts";

export type ModuleState =
  | { id: string; title: string; status: "loading" }
  | { id: string; title: string; status: "ready"; def: ModuleDef }
  | { id: string; title: string; status: "failed"; error: string };

export type ActionResult<T = unknown> = { ok: true; value: T } | { ok: false; reason: "unavailable" | "invalid" | "failed"; message: string };

export type Core = ReturnType<typeof createCore>;

/** Opens the device's data and starts the core. Modules load in the background, each on its own. */
export async function startCore(opts: { name: string; server: Server | null; modules: ModuleSource[] }) {
  const core = createCore(await openData(opts), opts.modules);
  core.loadAll();
  return core;
}

export function createCore(data: Pick<Data, "collection" | "openDoc" | "readDoc" | "makeCopy" | "readCopy" | "restoreCopy" | "status" | "onStatus">, sources: ModuleSource[]) {
  let modules: ModuleState[] = sources.map(({ id, title }) => ({ id, title, status: "loading" }));
  let blocks: BlockDef[] = [];
  const listeners = new Set<() => void>();
  const handlers = new Map<string, Set<(payload: unknown) => void>>();

  function set(next: ModuleState) {
    modules = modules.map((m) => (m.id === next.id ? next : m));
    blocks = modules.flatMap((m) => (m.status === "ready" ? (m.def.blocks ?? []) : []));
    listeners.forEach((l) => l());
  }

  async function load(id: string) {
    const source = sources.find((s) => s.id === id);
    if (!source) return;
    const { title } = source;
    set({ id, title, status: "loading" });
    try {
      const def = (await source.load()).default;
      check(source, def);
      def.collections?.forEach((c) => data.collection(scoped(id, c)));
      set({ id, title: def.title, status: "ready", def });
    } catch (e) {
      console.error(`Module "${id}" could not start`, e);
      set({ id, title, status: "failed", error: e instanceof Error ? e.message : String(e) });
    }
  }

  function check(source: ModuleSource, def: ModuleDef) {
    if (def.id !== source.id) throw new Error(`Expected module "${source.id}" but got "${def.id}".`);
    if (def.coreVersion !== CORE_VERSION) throw new Error(`"${def.id}" needs core version ${def.coreVersion}, this app has ${CORE_VERSION}.`);
    for (const named of [...(def.blocks ?? []).map((b) => b.type), ...(def.actions ?? []).map((a) => a.name)])
      if (!named.startsWith(`${def.id}.`)) throw new Error(`"${named}" must start with "${def.id}."`);
    for (const path of Object.keys(def.routes ?? {}))
      if (!source.addresses?.some((a) => a.path === path)) throw new Error(`"${def.id}" has a screen for "${path}", which its source does not name.`);
  }

  /** Modules can only reach collections they declared themselves. */
  function collectionFor(moduleId: string, name: string): DataStore {
    const state = modules.find((m) => m.id === moduleId);
    const def = state?.status === "ready" ? state.def.collections?.find((c) => c.name === name) : undefined;
    if (!def) throw new Error(`Module "${moduleId}" did not declare a collection named "${name}".`);
    return data.collection(scoped(moduleId, def));
  }

  const actions = () => modules.flatMap((m) => (m.status === "ready" ? (m.def.actions ?? []) : [])) as ActionDef[];

  return {
    modules: () => modules,
    sources: () => sources,
    blocks: () => blocks,
    subscribe: (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; },
    load,
    loadAll: () => Promise.all(sources.map((s) => load(s.id))),
    collectionFor,
    openDoc: data.openDoc,
    readDoc: data.readDoc,
    makeCopy: data.makeCopy,
    readCopy: data.readCopy,
    restoreCopy: data.restoreCopy,
    syncStatus: data.status,
    onSyncStatus: data.onStatus,

    actions,
    async runAction<T = unknown>(name: string, input: unknown): Promise<ActionResult<T>> {
      const action = actions().find((a) => a.name === name);
      if (!action) return { ok: false, reason: "unavailable", message: `"${name}" is not available right now.` };
      const parsed = action.input.safeParse(input);
      if (!parsed.success) return { ok: false, reason: "invalid", message: parsed.error.message };
      try {
        const moduleId = name.slice(0, name.indexOf("."));
        return { ok: true, value: (await action.run({ collection: (c) => collectionFor(moduleId, c) }, parsed.data)) as T };
      } catch (e) {
        return { ok: false, reason: "failed", message: e instanceof Error ? e.message : String(e) };
      }
    },

    /** Announce something. One listener failing does not affect the others or the sender. */
    emit(event: string, payload: unknown) {
      for (const h of handlers.get(event) ?? []) {
        try { h(payload); } catch (e) { console.error(`A listener for "${event}" failed`, e); }
      }
    },
    on(event: string, h: (payload: unknown) => void) {
      if (!handlers.has(event)) handlers.set(event, new Set());
      handlers.get(event)!.add(h);
      return () => { handlers.get(event)?.delete(h); };
    },
  };
}

const scoped = (moduleId: string, def: CollectionDef): CollectionDef => ({ ...def, name: `${moduleId}.${def.name}` });
