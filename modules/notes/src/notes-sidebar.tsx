import { useCollection, useCore } from "@zention/core";
import { Button, PageRow, PhoneBarNew } from "@zention/design";
import { Lightbulb, Trash2 } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router";
import { useIdeaBackfill } from "./idea-backfill.ts";
import { useIdeas } from "./use-ideas.ts";
import { CoverPiece } from "./covers.tsx";
import { Search } from "./search.tsx";
import { PageList } from "./page-list.tsx";
import { pageTree } from "./tree.ts";
import type { Note } from "./notes-page.tsx";

export function useNewNote() {
  const core = useCore();
  const navigate = useNavigate();
  return async (parentId?: string) => {
    const result = await core.runAction<{ id: string }>("notes.create", { parentId });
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
  const none = !pageTree(rows).inside(null).length;

  return (
    <div className="flex flex-col gap-2">
      <Button className="shrink-0 max-md:hidden" onClick={() => void create()}>New note</Button>
      <Search pages={rows} />
      <PageRow link={<NavLink to="/notes/ideas" />} picture={<Lightbulb aria-hidden="true" />}>
        <span className="flex justify-between gap-2">Ideas{ideas > 0 && <span className="text-muted-foreground">{ideas}</span>}</span>
      </PageRow>
      {ready && none && <p className="px-2 text-muted-foreground">Your notes will appear here.</p>}
      <Favourites pages={rows} />
      <PageList pages={rows} />
      <PageRow link={<NavLink to="/notes/trash" />} picture={<Trash2 aria-hidden="true" />}>Trash</PageRow>
    </div>
  );
}

/** The pages someone wants at hand, wherever they sit in the tree. */
function Favourites({ pages }: { pages: ({ id: string } & Partial<Note>)[] }) {
  const tree = pageTree(pages);
  const mine = pages.filter((p) => p.createdAt && p.favourite && !tree.trashed(p)).sort((a, b) => b.createdAt! - a.createdAt!);
  return mine.length > 0 && (
    <section aria-label="Favourites">
      <h2 className="px-2 pb-1 font-sans text-xs text-muted-foreground">Favourites</h2>
      <ul>{mine.map((p) => <li key={p.id}><PageRow link={<Link to={`/notes/${p.id}`} />} picture={<CoverPiece page={p} />}>{p.title || "Untitled"}</PageRow></li>)}</ul>
    </section>
  );
}
