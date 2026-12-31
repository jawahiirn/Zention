import { useCollection, useCore } from "@zention/core";
import { useEffect, useRef } from "react";
import { hasText, ideasInDoc } from "./doc-ideas.ts";
import { behind, type Idea } from "./idea-list.ts";
import type { Note } from "./notes-page.tsx";

const DONE = "zention:ideas-listed";

/** Lists the ideas of pages written before there was a list: each page once on each device. */
export function useIdeaBackfill() {
  const core = useCore();
  const notes = useCollection<Note>("items");
  const ideas = useCollection<Idea>("ideas");
  const latest = useRef(ideas);
  latest.current = ideas;
  const started = useRef(false);

  useEffect(() => {
    if (!notes.ready || !ideas.ready || started.current) return;
    started.current = true;
    const done = new Set<string>(JSON.parse(localStorage.getItem(DONE) ?? "[]"));
    void (async () => {
      for (const { id } of notes.rows.filter((n) => !done.has(n.id))) {
        const doc = core.openDoc(id);
        try {
          await doc.ready;
          // Text that is not on this device yet is looked at again next time.
          if (!hasText(doc.ydoc)) continue;
          for (const { id: idea, text, stage } of behind(latest.current.rows, id, ideasInDoc(doc.ydoc))) await latest.current.write(idea, { noteId: id, text, stage, removed: false });
          localStorage.setItem(DONE, JSON.stringify([...done.add(id)]));
        } catch (e) {
          console.error("Could not list the ideas of a page", e);
        } finally { doc.release(); }
      }
    })();
  }, [notes.ready, ideas.ready]);
}
