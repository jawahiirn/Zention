import { useCollection, useCore } from "@zention/core";
import { Button, PageRow, PhoneBarNew } from "@zention/design";
import { NavLink, useNavigate } from "react-router";
import { useIdeaBackfill } from "./idea-backfill.ts";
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
  const notes = rows.filter((n) => n.createdAt && !n.deleted).sort((a, b) => b.createdAt! - a.createdAt!);

  return (
    <div className="flex flex-col gap-2">
      <Button className="shrink-0 max-md:hidden" onClick={() => void create()}>New note</Button>
      {ready && !notes.length && <p className="px-2 text-muted-foreground">Your notes will appear here.</p>}
      <ul>{notes.map((n) => <li key={n.id}><PageRow link={<NavLink to={`/notes/${n.id}`} />}>{n.title || "Untitled"}</PageRow></li>)}</ul>
    </div>
  );
}
