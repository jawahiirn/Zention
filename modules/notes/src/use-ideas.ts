import { useCollection } from "@zention/core";
import type { Idea } from "./idea-list.ts";
import type { Note } from "./notes-page.tsx";
import { pageTree } from "./tree.ts";

/** Every idea that is still written somewhere, with the page it is on. */
export function useIdeas() {
  const notes = useCollection<Note>("items");
  const rows = useCollection<Idea>("ideas");
  const pages = pageTree(notes.rows);
  const ideas = rows.rows.flatMap((idea) => {
    const page = pages.get(idea.noteId ?? "");
    return !idea.removed && idea.text && page && !pages.trashed(page) ? [{ ...idea, text: idea.text, noteId: page.id, pageTitle: page.title || "Untitled", page }] : [];
  });
  return { ideas, ready: notes.ready && rows.ready };
}
