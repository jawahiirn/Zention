import { useCollection } from "@zention/core";
import { Button } from "@zention/design";
import { useNavigate } from "react-router";
import type { Note } from "./notes-page.tsx";
import { pageTree } from "./tree.ts";

/** The pages moved to the trash, to bring one back. Nothing here is erased. */
export function TrashPage() {
  const { rows, ready, write } = useCollection<Note>("items");
  const navigate = useNavigate();
  if (!ready) return null;
  const tree = pageTree(rows);
  const gone = rows.filter((n) => n.deleted).sort((a, b) => Number(b.createdAt) - Number(a.createdAt));

  return (
    <article className="flex max-w-[39.5rem]! flex-col gap-4 md:pt-14">
      <h1 className="text-3xl font-bold md:text-2xl">Trash</h1>
      {!gone.length && <p className="text-muted-foreground">The trash is empty.</p>}
      <ul className="divide-y">
        {gone.map((note) => (
          <li key={note.id} className="flex items-center gap-3 py-2">
            <span className="min-w-0 flex-1 truncate">{note.title || "Untitled"}</span>
            <Button variant="outline" size="sm" aria-label={`Put back ${note.title || "Untitled"}`}
              onClick={() => {
              // A page inside another that is still in the trash comes back at the top.
              void write(note.id, { deleted: false, ...(tree.above(note).some((p) => p.deleted) && { parentId: null }) });
              navigate(`/notes/${note.id}`);
            }}>Put back</Button>
          </li>
        ))}
      </ul>
    </article>
  );
}
