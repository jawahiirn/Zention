import { useCollection, useCore } from "@zention/core";
import { Button, Input, Message, buttonVariants, cn } from "@zention/design";
import { useState } from "react";
import { NavLink, Route, Routes, useNavigate, useParams } from "react-router";
import { NoteEditor } from "./editor.tsx";

type Note = { title: string; createdAt: number; deleted: boolean };

export function NotesPage() {
  const core = useCore();
  const navigate = useNavigate();
  const { rows, ready } = useCollection<Note>("items");
  // The note just deleted, while "Undo" is offered. It lives here because deleting leaves the note's page.
  const [deleted, setDeleted] = useState<string | null>(null);
  const { write } = useCollection<Note>("items");
  const undo = () => { void write(deleted!, { deleted: false }); navigate(`/notes/${deleted}`); setDeleted(null); };
  const notes = rows.filter((n) => n.createdAt && !n.deleted).sort((a, b) => b.createdAt! - a.createdAt!);

  const create = async () => {
    const result = await core.runAction<{ id: string }>("notes.create", {});
    if (result.ok) navigate(`/notes/${result.value.id}`);
    else console.error(result.message);
  };

  return (
    <div className="grid h-full grid-rows-[auto_1fr] sm:grid-cols-[15rem_1fr] sm:grid-rows-1">
      <aside className="flex max-h-[30vh] flex-col gap-2 overflow-auto border-b p-4 sm:max-h-none sm:border-r sm:border-b-0">
        <Button className="shrink-0" onClick={() => void create()}>New note</Button>
        {ready && !notes.length && <p className="text-muted-foreground">Your notes will appear here.</p>}
        <ul>{notes.map((n) => <li key={n.id}><NavLink to={`/notes/${n.id}`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "w-full justify-start aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-foreground")}><span className="truncate">{n.title || "Untitled"}</span></NavLink></li>)}</ul>
      </aside>
      <section className="overflow-auto p-4 *:mx-auto *:max-w-2xl sm:px-6 sm:py-10">
        <Routes>
          <Route path=":noteId" element={<NotePage onDelete={setDeleted} />} />
          <Route path="*" element={<p className="text-muted-foreground">Open a note, or start a new one.</p>} />
        </Routes>
      </section>
      <Message open={deleted !== null} onOpenChange={(open) => { if (!open) setDeleted(null); }} onUndo={undo}>Note deleted</Message>
    </div>
  );
}

function NotePage({ onDelete }: { onDelete: (id: string) => void }) {
  const id = useParams().noteId!;
  const navigate = useNavigate();
  const { rows, ready, write } = useCollection<Note>("items");
  const note = rows.find((n) => n.id === id);
  if (!ready) return null;
  if (!note || note.deleted) return <p className="text-muted-foreground">This note is not on this device.</p>;
  return (
    <article key={id}>
      <div className="flex items-center gap-2">
        <Input className="h-auto flex-1 rounded-none border-0 bg-transparent p-0 font-display text-3xl font-bold shadow-none md:text-4xl md:pointer-coarse:text-4xl dark:bg-transparent" data-writing aria-label="Title" placeholder="Untitled" value={note.title ?? ""} onChange={(e) => void write(id, { title: e.target.value })} />
        <Button variant="ghost" onClick={() => { void write(id, { deleted: true }); onDelete(id); navigate("/notes"); }}>Delete</Button>
      </div>
      <NoteEditor id={id} />
    </article>
  );
}
