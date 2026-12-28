import type { ModuleSource } from "@zention/core";

/** The only place that names modules. Each one is downloaded separately and can fail separately. */
export const modules: ModuleSource[] = [
  { id: "notes", title: "Notes", load: () => import("@zention/module-notes") },
];
