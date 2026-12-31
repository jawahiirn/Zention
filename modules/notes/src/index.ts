import { defineModule } from "@zention/core";
import { createNote } from "./actions.ts";
import { IdeaBlock } from "./idea-block.tsx";
import { NotesPage } from "./notes-page.tsx";
import { NewNoteInBar, NotesInHeader, NotesSidebar, SearchInBar, TrashLink } from "./notes-sidebar.tsx";

export default defineModule({
  id: "notes",
  title: "Pages",
  coreVersion: 1,
  Page: NotesPage,
  Sidebar: NotesSidebar,
  HeaderAction: NotesInHeader,
  NavItem: TrashLink,
  BarItem: SearchInBar,
  BarAction: NewNoteInBar,
  collections: [{ name: "items" }, { name: "ideas" }, { name: "moves" }],
  blocks: [{ type: "notes.idea", label: "Idea", initial: { stage: "Spark" }, View: IdeaBlock }],
  actions: [createNote],
});
