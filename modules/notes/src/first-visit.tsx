import { Cover, Disc } from "@zention/design";
import { useNavigate } from "react-router";
import { useNewNote } from "./notes-sidebar.tsx";

const text = (value: string) => [{ text: value }];
const STARTERS = [
  { name: "Plan something", about: "A page with headings", picture: <Cover scene="balcony" className="h-full" />, start: [
    { type: "h2", children: text("What it is for") }, { type: "p", children: text("") }, { type: "h2", children: text("What to do first") }, { type: "p", children: text("") },
  ] },
  { name: "Collect ideas", about: "A page with a first idea", picture: <span className="grid h-full place-items-center bg-primary text-primary-foreground"><Disc state="third" className="size-8 text-current" /></span>, start: [
    { type: "notes.idea", data: { stage: "Spark" }, children: text("") }, { type: "p", children: text("") },
  ] },
  { name: "Blank page", about: "Just start writing", picture: <span className="grid h-full place-items-center bg-sidebar"><span className="h-10 w-7 rounded-sm bg-background" /></span>, start: undefined },
];

/** What is shown while there is no page at all. */
export function FirstVisit() {
  const create = useNewNote();
  return (
    <div className="grid gap-4 py-6 md:py-12">
      <Cover scene="balcony" growth={2} className="h-32 w-full rounded-lg md:h-42" />
      <h1 className="text-3xl">Start with one page</h1>
      <p className="text-muted-foreground">You can write now, without an account or a connection. Clearing this browser's data can delete pages, so keep a copy from Settings.</p>
      <ul className="grid gap-3 sm:grid-cols-3">
        {STARTERS.map((s) => (
          <li key={s.name}>
            <button type="button" onClick={() => void create(undefined, s.start)} className="w-full cursor-pointer overflow-hidden rounded-lg border text-left hover:bg-accent active:bg-accent">
              <span className="block h-18" aria-hidden="true">{s.picture}</span>
              <span className="block p-3">
                <span className="block font-semibold">{s.name}</span>
                <span className="block text-xs text-muted-foreground">{s.about}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
