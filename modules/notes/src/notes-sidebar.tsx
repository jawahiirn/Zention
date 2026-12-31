import { useCollection, useCore } from "@zention/core";
import { Button, PageRow, PhoneBarNew } from "@zention/design";
import { Lightbulb, Trash2 } from "lucide-react";
import { NavLink, useNavigate } from "react-router";
import { useIdeaBackfill } from "./idea-backfill.ts";
import { useIdeas } from "./use-ideas.ts";
import type { Note } from "./notes-page.tsx";

function useNewNote() {
  const core = useCore();
  const navigate = useNavigate();
  return async () => {
    const result = await core.runAction<{ id: string }>("notes.create", {});
    if (result.ok) navigate(`/notes/${result.value.id}`);
    else console.error(result.message);
  };
}

/** On a phone the new note starts from the bar at the bottom. */
export function NewNoteInBar() {
  const create = useNewNote();
  return <PhoneBarNew aria-label="New note" onClick={() => void create()} />;
}

/** The notes, newest first, and the button that starts one. */
export function NotesSidebar() {
  const create = useNewNote();
  const { rows, ready } = useCollection<Note>("items");
  useIdeaBackfill();
  const ideas = useIdeas().ideas.length;
  const notes = rows.filter((n) => n.createdAt && !n.deleted).sort((a, b) => b.createdAt! - a.createdAt!);

  return (
    <div className="flex flex-col gap-2">
      <Button className="shrink-0 max-md:hidden" onClick={() => void create()}>New note</Button>
      <PageRow link={<NavLink to="/notes/ideas" />} picture={<Lightbulb aria-hidden="true" />}>
        <span className="flex justify-between gap-2">Ideas{ideas > 0 && <span className="text-muted-foreground">{ideas}</span>}</span>
      </PageRow>
      {ready && !notes.length && <p className="px-2 text-muted-foreground">Your notes will appear here.</p>}
      <ul>{notes.map((n) => <li key={n.id}><PageRow link={<NavLink to={`/notes/${n.id}`} />}>{n.title || "Untitled"}</PageRow></li>)}</ul>
      <PageRow link={<NavLink to="/notes/trash" />} picture={<Trash2 aria-hidden="true" />}>Trash</PageRow>
    </div>
  );
}
