import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { startCore } from "./core.ts";
import { openServer } from "./data/server.ts";
import type { ModuleDef } from "./module.ts";
import { CoreProvider, ModulePage } from "./react.tsx";

/** Runs one module with nothing but the core around it. */
export async function runAlone(def: ModuleDef, opts: { apiUrl: string | null }) {
  const core = await startCore({ server: opts.apiUrl === null ? null : openServer(opts.apiUrl), name: `zention-alone-${def.id}`, modules: [{ id: def.id, title: def.title, load: async () => ({ default: def }) }] });
  createRoot(document.getElementById("root")!).render(
    <BrowserRouter>
      <CoreProvider core={core}>
        <main className="h-dvh">
          <Routes>
            <Route path={`/${def.id}/*`} element={<ModulePage id={def.id} />} />
            <Route path="*" element={<Navigate to={`/${def.id}`} replace />} />
          </Routes>
        </main>
      </CoreProvider>
    </BrowserRouter>,
  );
}
