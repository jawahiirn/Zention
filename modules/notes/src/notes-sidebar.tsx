import { useCollection, useCore } from "@zention/core";
import { Button, Cover, Disc, PageRow, PhoneBarNew } from "@zention/design";
import { Plus, Trash2 } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router";
import { useIdeaBackfill } from "./idea-backfill.ts";
import { useIdeas } from "./use-ideas.ts";
import { PagePicture, coverOf } from "./covers.tsx";
import { LAST_PAGE } from "./last-page.ts";
import { Search } from "./search.tsx";
import { PageList } from "./page-list.tsx";
import { pageTree } from "./tree.ts";
import type { Note } from "./notes-page.tsx";

export function useNewNote() {
  const core = useCore();
  const navigate = useNavigate();
  /** `start` is what the new page's text begins with. */
  return async (parentId?: string, start?: object[]) => {
    const result = await core.runAction<{ id: string }>("notes.create", { parentId });
    if (result.ok) navigate(`/notes/${result.value.id}`, { state: { start } });
    else console.error(result.message);
  };
}

/** On a phone the new note starts from the bar at the bottom. */
export function NewNoteInBar() {
  const create = useNewNote();
  return <PhoneBarNew aria-label="New page" onClick={() => void create()} />;
}

/** Search, and at the end of the header, after the save status, the new note. */
export function NotesInHeader() {
  const create = useNewNote();
  const { rows, ready } = useCollection<Note>("items");
  return (
    <>
      {/* Not even one in the trash: someone who binned everything still needs the way to it. */}
      {ready && !rows.some((r) => r.createdAt) && <span data-no-pages hidden />}
      <Search pages={rows} />
      <Button className="order-last group-has-[[data-no-pages]]/app:group-has-[[data-way-in]]/app:hidden max-md:hidden" onClick={() => void create()}><Plus aria-hidden="true" />New page</Button>
    </>
  );
}

export const TrashLink = () => <PageRow link={<NavLink to="/notes/trash" />} picture={<Trash2 aria-hidden="true" />}>Trash</PageRow>;

export function SearchInBar() {
  return <Search pages={useCollection<Note>("items").rows} inBar />;
}

/** On a phone, the way back to the page last open. */
function ContinueWriting({ pages }: { pages: ({ id: string } & Partial<Note>)[] }) {
  const tree = pageTree(pages);
  const here = pages.filter((p) => p.createdAt && !tree.trashed(p)).sort((a, b) => b.createdAt! - a.createdAt!);
  const page = here.find((p) => p.id === localStorage.getItem(LAST_PAGE)) ?? here[0];
  if (!page) return null;
  const scene = coverOf(page);
  return (
    <Link to={`/notes/${page.id}`} className="block shrink-0 overflow-hidden rounded-lg bg-background md:hidden">
      {scene && <Cover scene={scene} className="h-27.5 w-full" />}
      <span className="block p-3">
        <span className="block text-xs text-muted-foreground">Continue writing</span>
        <span className="block truncate font-display font-bold">{page.title || "Untitled"}</span>
      </span>
    </Link>
  );
}

/** Ideas, favourites and the pages. */
export function NotesSidebar() {
  const { rows, ready } = useCollection<Note>("items");
  useIdeaBackfill();
  const ideas = useIdeas().ideas.length;
  const none = !pageTree(rows).inside(null).length;

  return (
    <div className="flex flex-col gap-5">
      <ContinueWriting pages={rows} />
      {!none && (
        <PageRow link={<NavLink to="/notes/ideas" />} picture={<Disc state="half" className="text-muted-foreground" />}>
          <span className="flex justify-between gap-2">Ideas{ideas > 0 && <span className="text-muted-foreground">{ideas}</span>}</span>
        </PageRow>
      )}
      <Favourites pages={rows} />
      {ready && (
        <section aria-label="Pages">
          <h2 className="px-2 pb-1 font-sans text-xs font-normal text-muted-foreground max-md:sr-only">Pages</h2>
          {none ? <p className="px-2 text-sm text-muted-foreground">Your pages will appear here.</p> : <PageList pages={rows} />}
        </section>
      )}
    </div>
  );
}

/** The pages someone wants at hand, wherever they sit in the tree. */
function Favourites({ pages }: { pages: ({ id: string } & Partial<Note>)[] }) {
  const tree = pageTree(pages);
  const mine = pages.filter((p) => p.createdAt && p.favourite && !tree.trashed(p)).sort((a, b) => b.createdAt! - a.createdAt!);
  return mine.length > 0 && (
    <section aria-label="Favourites" className="max-md:hidden">
      <h2 className="px-2 pb-1 font-sans text-xs font-normal text-muted-foreground">Favourites</h2>
      <ul className="flex flex-col gap-0.5">{mine.map((p) => <li key={p.id}><PageRow link={<Link to={`/notes/${p.id}`} />} picture={<PagePicture page={p} />}>{p.title || "Untitled"}</PageRow></li>)}</ul>
    </section>
  );
}
