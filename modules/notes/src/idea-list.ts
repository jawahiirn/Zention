import { useCollection } from "@zention/core";
import { useEffect, useRef } from "react";
import { IDEA } from "./ideas.ts";
import { stageOf, type Stage } from "./stages.tsx";

/** One row per idea, named by the idea's own id. The page's text stays the truth. */
export type Idea = { noteId: string; text: string; stage: Stage; removed: boolean };
export type Found = { id: string; text: string; stage: Stage };

type Node = { type?: string; data?: Record<string, unknown>; children?: Node[]; text?: string };

const textOf = (node: Node): string => node.text ?? (node.children ?? []).map(textOf).join("");

/** The ideas in a page's text, in the order they are written. */
export const ideasIn = (nodes: unknown[]): Found[] => (nodes as Node[]).flatMap((node) => {
  if (node.type !== IDEA) return ideasIn(node.children ?? []);
  const id = node.data?.id;
  return typeof id === "string" ? [{ id, text: textOf(node).trim(), stage: stageOf(node.data?.stage) }] : [];
});

/** The ideas whose row does not yet say what the page says. */
export const behind = (rows: ({ id: string } & Partial<Idea>)[], noteId: string, found: Found[]) => found.filter(({ id, text, stage }) => {
  const row = rows.find((r) => r.id === id);
  return row?.noteId !== noteId || row.text !== text || row.stage !== stage || row.removed !== false;
});

const PAUSE_MS = 500;

/**
 * Keeps the list in step with one page, a moment after writing stops. An idea is marked removed only
 * if it was seen in this page and then went, so text that has not arrived yet removes nothing.
 */
export function useIdeaList(noteId: string) {
  const { rows, ready, write } = useCollection<Idea>("ideas");
  const list = useRef({ rows, ready, write });
  list.current = { rows, ready, write };
  const pending = useRef<{ found: Found[]; timer: ReturnType<typeof setTimeout> } | null>(null);
  const seen = useRef(new Set<string>());

  const save = () => {
    const waiting = pending.current;
    if (!waiting) return;
    clearTimeout(waiting.timer);
    const { rows, ready, write } = list.current;
    if (!ready) { waiting.timer = setTimeout(save, PAUSE_MS); return; }
    pending.current = null;
    for (const { id, text, stage } of behind(rows, noteId, waiting.found)) void write(id, { noteId, text, stage, removed: false });
    const now = new Set(waiting.found.map((f) => f.id));
    for (const id of seen.current) if (!now.has(id)) void write(id, { removed: true });
    seen.current = now;
  };
  // Leaving the page does not lose the last words.
  useEffect(() => save, []);

  return (value: unknown[]) => {
    const found = ideasIn(value);
    found.forEach((f) => seen.current.add(f.id));
    clearTimeout(pending.current?.timer);
    pending.current = { found, timer: setTimeout(save, PAUSE_MS) };
  };
}
