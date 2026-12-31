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
  /** Screens for the other addresses the module's source names, such as `/login`. */
  routes?: Record<string, ComponentType>;
  /** The module's own part of the sidebar, such as its list of pages. The shell only gives it a place. */
  Sidebar?: ComponentType;
  /** On a phone, in the bar under the list: the one thing the module starts. */
  BarAction?: ComponentType;
  /** Beside the app's name at the top of the sidebar: a small button for the one thing the module starts. */
  HeaderAction?: ComponentType;
  /** On a phone, a place of the module's own in that bar, such as search. */
  BarItem?: ComponentType;
  /** The module's part of a phone's "You" screen, such as who is signed in. */
  You?: ComponentType;
  /** Shown at the end of the navigation. */
  NavItem?: ComponentType;
  collections?: CollectionDef[];
  blocks?: BlockDef[];
  // biome-ignore lint: each action has its own input type
  actions?: ActionDef<any, any>[];
};

export const defineModule = (def: ModuleDef): ModuleDef => def;
export const defineAction = <I extends z.ZodType, O>(def: ActionDef<I, O>): ActionDef<I, O> => def;

/** An address outside `/<id>`. `whole` means the screen has no navigation around it. */
export type Address = { path: string; whole?: boolean };

export type ModuleSource = {
  id: string;
  title: string;
  /** Known before the module loads, so the app can say it is loading, or that it failed. */
  addresses?: Address[];
  /** `false` for a module without a page of its own, so it gets no tab. */
  tab?: boolean;
  load: () => Promise<{ default: ModuleDef }>;
};
