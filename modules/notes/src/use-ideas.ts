import { useCollection } from "@zention/core";
import type { Idea } from "./idea-list.ts";
import type { Note } from "./notes-page.tsx";

/** Every idea that is still written somewhere, with the page it is on. */
export function useIdeas() {
  const notes = useCollection<Note>("items");
  const rows = useCollection<Idea>("ideas");
  const pages = new Map(notes.rows.map((n) => [n.id, n]));
  const ideas = rows.rows.flatMap((idea) => {
    const page = pages.get(idea.noteId ?? "");
    return !idea.removed && idea.text && page && !page.deleted ? [{ ...idea, text: idea.text, noteId: page.id, pageTitle: page.title || "Untitled" }] : [];
  });
  return { ideas, ready: notes.ready && rows.ready };
}
