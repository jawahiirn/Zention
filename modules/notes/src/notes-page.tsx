import { useCollection } from "@zention/core";
import { Button, Cover, Input, Message, cn, iconOf } from "@zention/design";
import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Route, Routes, useLocation, useNavigate, useParams } from "react-router";
import { NoteEditor } from "./editor.tsx";
import { useIdeaList } from "./idea-list.ts";
import { PageMenu } from "./page-menu.tsx";
import { MoveDialog } from "./move-dialog.tsx";
import { IconDialog } from "./icon-dialog.tsx";
import { CoverDialog, coverOf, growthOf } from "./covers.tsx";
import { useIdeas } from "./use-ideas.ts";
import { useNewNote } from "./notes-sidebar.tsx";
import { pageTree } from "./tree.ts";
import { IdeasPage } from "./ideas-page.tsx";
import { TrashPage } from "./trash-page.tsx";
import { FirstVisit } from "./first-visit.tsx";
import { LAST_PAGE } from "./last-page.ts";

export type Note = { title: string; createdAt: number; deleted: boolean; parentId?: string | null; favourite?: boolean; cover?: string | null; icon?: string | null };

export function NotesPage() {
  const navigate = useNavigate();
  const { rows, write } = useCollection<Note>("items");
  // The note just deleted, while "Undo" is offered. It lives here because deleting leaves the note's page.
  const [deleted, setDeleted] = useState<string | null>(null);
  const undo = () => { void write(deleted!, { deleted: false }); navigate(`/notes/${deleted}`); setDeleted(null); };

  return (
    <div className="h-full overflow-auto">
      <section className="p-4 *:mx-auto *:max-w-2xl max-md:pt-0 sm:px-6">
        <Routes>
          <Route path="ideas" element={<IdeasPage />} />
          <Route path="trash" element={<TrashPage />} />
          <Route path=":noteId" element={<NotePage onDelete={setDeleted} />} />
          <Route path="*" element={<Nothing />} />
        </Routes>
      </section>
      <Message open={deleted !== null} onOpenChange={(open) => { if (!open) setDeleted(null); }} onUndo={undo}>{rows.find((n) => n.id === deleted)?.title || "Untitled"} moved to trash</Message>
    </div>
  );
}

/** No page is open. With none at all, this is where the first one starts. */
function Nothing() {
  const { rows, ready } = useCollection<Note>("items");
  if (!ready) return null;
  return pageTree(rows).inside(null).length ? <p className="text-muted-foreground">Open a page, or start a new one.</p> : <FirstVisit />;
}

function NotePage({ onDelete }: { onDelete: (id: string) => void }) {
  const id = useParams().noteId!;
  const navigate = useNavigate();
  const { rows, ready, write } = useCollection<Note>("items");
  const note = rows.find((n) => n.id === id);
  const create = useNewNote();
  const { ideas } = useIdeas();
  const [moving, setMoving] = useState(false);
  const [changing, setChanging] = useState(false);
  const [picking, setPicking] = useState(false);
  useEffect(() => localStorage.setItem(LAST_PAGE, id), [id]);
  if (!ready) return null;
  if (!note) return <p className="text-muted-foreground">This page is not on this device.</p>;
  if (pageTree(rows).trashed(note)) return <p className="text-muted-foreground">This page is in the trash.</p>;
  const scene = coverOf(note);
  const growth = growthOf(ideas.filter((i) => i.noteId === id).map((i) => i.stage));
  return (
    // The cover runs across the sheet; the writing under it keeps to a readable width.
    <article key={id} data-page-open className="max-w-none!">
      {/* Along the top of the sheet. The save status is in the shell's header. */}
      <div className="-mt-2 mb-2 flex h-9 items-center justify-end gap-1 max-md:fixed max-md:top-2.5 max-md:right-2 max-md:z-10 max-md:m-0">
        <Where pages={rows} page={note} />
        <Button variant="ghost" size="icon" className="max-md:hidden" aria-label="Favourite" aria-pressed={!!note.favourite} onClick={() => void write(id, { favourite: !note.favourite })}><Star aria-hidden="true" className={cn(note.favourite && "fill-marigold text-marigold")} /></Button>
        <PageMenu title={note.title || "Untitled"} onIcon={() => setPicking(true)} onCover={() => setChanging(true)} favourite={!!note.favourite} onFavourite={() => void write(id, { favourite: !note.favourite })} onAddInside={() => void create(id)} onMove={() => setMoving(true)} onTrash={() => { void write(id, { deleted: true }); onDelete(id); navigate("/notes"); }} />
      </div>
      {scene && <Cover scene={scene} growth={growth} className="mb-5 h-31 w-full rounded-lg md:mb-8 md:h-42" />}
      <div className="mx-auto max-w-[39.5rem]">
        <Input className="h-auto w-full rounded-none border-0 bg-transparent p-0 font-display text-3xl font-bold shadow-none md:text-4xl md:pointer-coarse:text-4xl dark:bg-transparent" data-writing aria-label="Title" placeholder="Untitled" value={note.title ?? ""} onChange={(e) => void write(id, { title: e.target.value })} />
      <ListedEditor id={id} />
      <IconDialog current={iconOf({ ...note, id })} open={picking} onOpenChange={setPicking} onChoose={(icon) => void write(id, { icon })} />
      <CoverDialog current={scene} open={changing} onOpenChange={setChanging} onChoose={(cover) => void write(id, { cover })} />
      <MoveDialog id={id} pages={rows} open={moving} onOpenChange={setMoving} onMove={(parentId) => void write(id, { parentId })} />
      </div>
    </article>
  );
}

/** The way down to this page. A phone has "‹ Pages" in its header instead. */
function Where({ pages, page }: { pages: ({ id: string } & Partial<Note>)[]; page: Partial<Note> }) {
  const tree = pageTree(pages);
  const above: ({ id: string } & Partial<Note>)[] = [];
  // A page moved offline can end up inside itself, so each is passed once.
  for (let at = page.parentId ? tree.get(page.parentId) : undefined; at && !above.includes(at); at = at.parentId ? tree.get(at.parentId) : undefined) above.unshift(at);
  const link = "shrink-0 max-w-40 truncate rounded-sm hover:bg-accent active:bg-accent";
  return (
    <nav aria-label="Where this page is" className="mr-auto flex min-w-0 items-center gap-1 overflow-hidden text-sm text-muted-foreground max-md:hidden">
      <Link to="/notes" className={link}>Pages</Link>
      {above.map((p) => <span key={p.id} className="contents"><span aria-hidden="true">/</span><Link to={`/notes/${p.id}`} className={link}>{p.title || "Untitled"}</Link></span>)}
      <span aria-hidden="true">/</span>
      <span className="truncate" aria-current="location">{page.title || "Untitled"}</span>
    </nav>
  );
}

/** The page's text, with its ideas kept in the list. */
function ListedEditor({ id }: { id: string }) {
  const start = (useLocation().state as { start?: object[] } | null)?.start;
  return <NoteEditor id={id} start={start} onText={useIdeaList(id)} />;
}
