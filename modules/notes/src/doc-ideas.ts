import * as Y from "yjs";
import type { Found } from "./idea-list.ts";
import type { Stage } from "./stages.tsx";
import { IDEA } from "./ideas.ts";
import { stageOf } from "./stages.tsx";

// A page's text as the editor keeps it: each block is a Y.XmlText inside another.
const content = (ydoc: Y.Doc) => ydoc.get("content", Y.XmlText);
const parts = (text: Y.XmlText) => text.toDelta() as { insert: string | Y.XmlText }[];
const textOf = (text: Y.XmlText): string => parts(text).map(({ insert }) => (typeof insert === "string" ? insert : textOf(insert))).join("");
const ideasUnder = (text: Y.XmlText): Y.XmlText[] => parts(text).flatMap(({ insert }) =>
  typeof insert === "string" ? [] : insert.getAttribute("type") === IDEA ? [insert] : ideasUnder(insert));

/** The words of a page, for searching: a space between its blocks. */
export const pageText = (ydoc: Y.Doc) => parts(content(ydoc)).map(({ insert }) => (typeof insert === "string" ? insert : textOf(insert))).join(" ").trim();

/** Whether the page's text is on this device at all. */
export const hasText = (ydoc: Y.Doc) => content(ydoc).length > 0;

/** The ideas of a page that is not open. One written before ideas had ids is given one. */
export const ideasInDoc = (ydoc: Y.Doc): Found[] => ideasUnder(content(ydoc)).map((block) => {
  const data = (block.getAttribute("data") ?? {}) as Record<string, unknown>;
  const id = typeof data.id === "string" ? data.id : crypto.randomUUID();
  if (id !== data.id) block.setAttribute("data", { ...data, id } as never);
  return { id, text: textOf(block).trim(), stage: stageOf(data.stage) };
});

/** Changes an idea's stage as the editor would. `false` if the idea is not in this text. */
export function setStageInDoc(ydoc: Y.Doc, ideaId: string, stage: Stage): boolean {
  const block = ideasUnder(content(ydoc)).find((b) => (b.getAttribute("data") as { id?: unknown } | undefined)?.id === ideaId);
  if (block) block.setAttribute("data", { ...(block.getAttribute("data") as object), stage } as never);
  return !!block;
}
