import { Cover, Disc } from "@zention/design";
import { useNavigate } from "react-router";
import { useNewNote } from "./notes-sidebar.tsx";

const text = (value: string) => [{ text: value }];
/* A starter's little drawing, 40 high and cut to the card's width. */
const Picture = ({ children }: { children: React.ReactNode }) => <svg viewBox="-27.6 0 95.2 40" preserveAspectRatio="xMidYMid slice" className="block size-full">{children}</svg>;
const STARTERS = [
  { name: "Plan something", about: "A page with headings", picture: (
    <Picture>
      <rect x="-80" width="200" height="40" className="fill-scene-sky" />
      <ellipse cx="20" cy="16.5" rx="3.4" ry="8.5" className="fill-leaf" transform="rotate(-40 20 25)" />
      <ellipse cx="20" cy="16.5" rx="3.4" ry="8.5" className="fill-leaf" transform="rotate(40 20 25)" />
      <ellipse cx="20" cy="15" rx="4" ry="10" className="fill-cover-pine" />
      <path d="M12 24h16l-2.5 11h-11z" className="fill-cover-brick" />
    </Picture>
  ), start: [
    { type: "h2", children: text("What it is for") }, { type: "p", children: text("") }, { type: "h2", children: text("What to do first") }, { type: "p", children: text("") },
  ] },
  { name: "Collect ideas", about: "A page with a first idea", picture: (
    <Picture>
      <rect x="-80" width="200" height="40" className="fill-cover-pine" />
      <circle cx="20" cy="20" r="10" fill="none" strokeWidth="2.5" className="stroke-primary-foreground" />
      <path d="M20 20v-6a6 6 0 0 1 5.2 9z" className="fill-primary-foreground" />
    </Picture>
  ), start: [
    { type: "notes.idea", data: { stage: "Spark" }, children: text("") }, { type: "p", children: text("") },
  ] },
  { name: "Blank page", about: "Just start writing", picture: (
    <Picture>
      <rect x="-80" width="200" height="40" className="fill-secondary" />
      <rect x="11" y="6" width="18" height="40" rx="2" className="fill-background" />
      <path d="M15 14h7" strokeWidth="2.5" className="stroke-primary" />
      <path d="M15 20h10M15 25h10" strokeWidth="1.5" className="stroke-input" />
    </Picture>
  ), start: undefined },
];

/** What is shown while there is no page at all. */
export function FirstVisit() {
  const create = useNewNote();
  return (
    <div className="mx-auto grid max-w-[39.5rem]! gap-7 py-6 md:py-12">
      <Cover scene="balcony" growth={2} preserveAspectRatio="xMidYMax slice" className="h-32 w-full rounded-lg md:h-50" />
      <div className="grid gap-3">
        <h1 className="text-3xl md:text-4xl">Start with one page</h1>
        <p className="text-[1.0625rem] leading-7 text-pretty text-muted-foreground"><span className="group-has-[[data-signed-in]]/app:hidden">You can write now, without an account or a connection.</span><span className="hidden group-has-[[data-signed-in]]/app:inline">You are signed in and can write without a connection.</span> Pages are kept in this browser, so clearing its data deletes them.</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-3">
        {STARTERS.map((s) => (
          <li key={s.name}>
            <button type="button" onClick={() => void create(undefined, s.start)} className="w-full cursor-pointer overflow-hidden rounded-lg border border-input text-left hover:bg-accent active:bg-accent">
              <span className="block h-21" aria-hidden="true">{s.picture}</span>
              <span className="block px-3.5 pt-3 pb-3.5">
                <span className="block text-base font-medium">{s.name}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">{s.about}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
