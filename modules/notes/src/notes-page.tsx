import { useCollection, useCore } from "@zention/core";
import { Button } from "@zention/design";
import { NavLink, Route, Routes, useNavigate, useParams } from "react-router";
import { NoteEditor } from "./editor.tsx";
import "./notes.css";

type Note = { title: string; createdAt: number; deleted: boolean };

export function NotesPage() {
  const core = useCore();
  const navigate = useNavigate();
  const { rows, ready } = useCollection<Note>("items");
  const notes = rows.filter((n) => n.createdAt && !n.deleted).sort((a, b) => b.createdAt! - a.createdAt!);

  const create = async () => {
    const result = await core.runAction<{ id: string }>("notes.create", {});
    if (result.ok) navigate(`/notes/${result.value.id}`);
    else console.error(result.message);
  };

  return (
    <div className="notes">
      <aside className="notes-list">
        <Button kind="primary" onClick={() => void create()}>New note</Button>
        {ready && !notes.length && <p className="zen-muted">Your notes will appear here.</p>}
        <ul>{notes.map((n) => <li key={n.id}><NavLink to={`/notes/${n.id}`}>{n.title || "Untitled"}</NavLink></li>)}</ul>
      </aside>
      <section className="notes-page">
        <Routes>
          <Route path=":noteId" element={<NotePage />} />
          <Route path="*" element={<p className="zen-muted">Open a note, or start a new one.</p>} />
        </Routes>
      </section>
    </div>
  );
}

function NotePage() {
  const id = useParams().noteId!;
  const navigate = useNavigate();
  const { rows, ready, write } = useCollection<Note>("items");
  const note = rows.find((n) => n.id === id);
  if (!ready) return null;
  if (!note || note.deleted) return <p className="zen-muted">This note is not on this device.</p>;
  return (
    <article key={id}>
      <div className="note-head">
        <input className="note-title" aria-label="Title" placeholder="Untitled" value={note.title ?? ""} onChange={(e) => void write(id, { title: e.target.value })} />
        <Button kind="quiet" onClick={() => { void write(id, { deleted: true }); navigate("/notes"); }}>Delete</Button>
      </div>
      <NoteEditor id={id} />
    </article>
  );
}
