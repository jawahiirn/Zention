import { useCollection, useCore } from "@zention/core";
import { useNavigate } from "react-router";
import { setStageInDoc } from "./doc-ideas.ts";
import type { Idea } from "./idea-list.ts";
import type { Stage } from "./stages.tsx";

/** Changes an idea's stage from outside its page: in the page's text first, then in the list. */
export function useChangeStage() {
  const core = useCore();
  const navigate = useNavigate();
  const { write } = useCollection<Idea>("ideas");
  return async (idea: { id: string; noteId: string }, stage: Stage) => {
    const doc = core.openDoc(idea.noteId);
    try {
      await doc.ready;
      if (setStageInDoc(doc.ydoc, idea.id, stage)) await write(idea.id, { stage });
      // The page's text is not on this device yet: opening the page fetches it.
      else navigate(`/notes/${idea.noteId}`);
    } finally { doc.release(); }
  };
}
