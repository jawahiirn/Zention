import type { ComponentType, ReactNode } from "react";
import type { z } from "zod";
import type { CollectionDef, DataStore } from "./data/data.ts";

/** Raised only when a change would break existing modules. */
export const CORE_VERSION = 1;

export type BlockProps = { data: Record<string, unknown>; update: (data: Record<string, unknown>) => void; children: ReactNode };

/** A block any module can add to the editor. It knows nothing about which editor shows it. */
export type BlockDef = { type: string; label: string; initial: Record<string, unknown>; View: ComponentType<BlockProps> };

export type ActionContext = { collection: (name: string) => DataStore };

/** One named operation, used the same way by buttons, the in-app AI and MCP. */
export type ActionDef<I extends z.ZodType = z.ZodType, O = unknown> = {
  name: string;
  description: string;
  access: "read" | "write";
  input: I;
  run: (ctx: ActionContext, input: z.output<I>) => Promise<O>;
};

export type ModuleDef = {
  id: string;
  title: string;
  coreVersion: number;
  /** Shown at /<id>/... The module handles everything below that address. */
  Page?: ComponentType;
  collections?: CollectionDef[];
  blocks?: BlockDef[];
  // biome-ignore lint: each action has its own input type
  actions?: ActionDef<any, any>[];
};

export const defineModule = (def: ModuleDef): ModuleDef => def;
export const defineAction = <I extends z.ZodType, O>(def: ActionDef<I, O>): ActionDef<I, O> => def;

export type ModuleSource = { id: string; title: string; load: () => Promise<{ default: ModuleDef }> };
