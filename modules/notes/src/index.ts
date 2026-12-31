import { defineModule } from "@zention/core";
import { createNote } from "./actions.ts";
import { IdeaBlock } from "./idea-block.tsx";
import { NotesPage } from "./notes-page.tsx";
import { NewNoteInBar, NotesSidebar } from "./notes-sidebar.tsx";

export default defineModule({
  id: "notes",
  title: "Notes",
  coreVersion: 1,
  Page: NotesPage,
  Sidebar: NotesSidebar,
  BarAction: NewNoteInBar,
  collections: [{ name: "items" }, { name: "ideas" }, { name: "moves" }],
  blocks: [{ type: "notes.idea", label: "Idea", initial: { stage: "Spark" }, View: IdeaBlock }],
  actions: [createNote],
});
