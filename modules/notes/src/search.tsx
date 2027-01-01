import { useCore } from "@zention/core";
import { Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, Input, PageRow, PhoneBarItem, cn } from "@zention/design";
import { Search as Glass, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { PagePicture } from "./covers.tsx";
import { pageText } from "./doc-ideas.ts";
import { find } from "./find.ts";
import type { Note } from "./notes-page.tsx";
import { pageTree } from "./tree.ts";

type Page = { id: string } & Partial<Note>;

/** The search field in the header, or the place in a phone's bar, and Ctrl K from anywhere. */
export function Search({ pages, inBar }: { pages: Page[]; inBar?: boolean }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    // A phone has a place in the bar instead; only the header's listens for Ctrl K.
    if (inBar) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      {inBar ? <PhoneBarItem aria-label="Search" onClick={() => setOpen(true)}><Glass aria-hidden="true" /></PhoneBarItem> : (
        <Button variant="outline" className="min-w-0 flex-1 justify-start bg-background font-normal text-muted-foreground max-md:hidden md:max-w-105" onClick={() => setOpen(true)}>
          <Glass aria-hidden="true" /><span className="truncate">Search pages</span><span className="ml-auto text-xs max-lg:hidden">Ctrl K</span>
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="content-start gap-0 overflow-hidden p-0 pb-0 max-md:h-dvh max-md:max-h-dvh max-md:content-stretch max-md:rounded-none max-md:border-0 md:top-30 md:w-150 md:translate-y-0 md:pb-0">
          {/* The drawing has no heading; a screen reader still gets one. */}
          <DialogTitle className="sr-only">Search</DialogTitle>
          <DialogDescription className="sr-only">Titles and words of the pages on this device.</DialogDescription>
          <Finder pages={pages} onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Lives only while the search is open, so the words are read afresh each time. */
function Finder({ pages, onClose }: { pages: Page[]; onClose: () => void }) {
  const core = useCore();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [texts, setTexts] = useState(new Map<string, string>());
  const tree = pageTree(pages);
  const here = pages.filter((p) => p.createdAt && !tree.trashed(p)).sort((a, b) => b.createdAt! - a.createdAt!);

  useEffect(() => {
    let current = true;
    void (async () => {
      const read = new Map<string, string>();
      for (const { id } of here) read.set(id, pageText(await core.readDoc(id)));
      if (current) setTexts(read);
    })().catch((e) => console.error("Could not read the pages", e));
    return () => { current = false; };
  }, []);

  const results = find(here, texts, query);
  const go = (id: string) => { onClose(); navigate(`/notes/${id}`); };
  return (
    <form className="flex min-h-0 min-w-0 flex-col" onSubmit={(e) => { e.preventDefault(); if (results[0]) go(results[0].id); }}>
      <div className="flex items-center gap-3.5 border-b px-4 max-md:m-4 max-md:mb-2 max-md:rounded-lg max-md:border max-md:pr-1">
        <Glass className="size-4.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <Input autoFocus data-writing type="search" aria-label="Search for" placeholder="Search" className="h-15 rounded-none border-0 bg-transparent px-0 text-base shadow-none focus-visible:ring-0 focus-visible:outline-0 dark:bg-transparent [&::-webkit-search-cancel-button]:hidden" value={query} onChange={(e) => setQuery(e.target.value)} />
        <DialogClose asChild><Button type="button" variant="ghost" size="icon" className="md:hidden" aria-label="Close search"><X aria-hidden="true" /></Button></DialogClose>
      </div>
      {results.length > 0 && <p className="px-4 text-xs text-muted-foreground md:hidden">{results.length} {results.length === 1 ? "page" : "pages"} on this device</p>}
      {query.trim() && !results.length && <p className="p-4 text-muted-foreground" role="status">Nothing found.</p>}
      <ul className="max-h-96 overflow-y-auto p-2 empty:hidden max-md:max-h-none max-md:min-h-0 max-md:divide-y" aria-label="Found">
        {results.map(({ id, snippet }, i) => {
          const page = tree.get(id)!;
          const parent = page.parentId ? tree.get(page.parentId) : undefined;
          return (
            <li key={id}>
              <PageRow className={cn("h-auto items-start py-3 pointer-coarse:h-auto [&_[data-slot=page-icon]]:size-8", i === 0 && "md:bg-secondary md:shadow-[inset_3px_0_0_var(--primary)]")} link={<button type="button" onClick={() => go(id)} />} picture={<PagePicture page={page} />}>
                <span className="block truncate">{page.title || "Untitled"}</span>
                <span className="block truncate font-normal max-md:line-clamp-2 max-md:whitespace-normal"><Marked text={snippet} word={query.trim()} /></span>
                {parent && <span className="block truncate text-xs font-normal text-muted-foreground">In {parent.title || "Untitled"}</span>}
              </PageRow>
            </li>
          );
        })}
      </ul>
      <p className="flex justify-between border-t px-5 py-3 text-xs text-muted-foreground max-md:hidden"><span>Searches the pages on this device</span><span className="max-md:hidden">Enter to open</span></p>
    </form>
  );
}

/** The text with what was typed marked in it. */
function Marked({ text, word }: { text: string; word: string }) {
  const at = text.toLowerCase().indexOf(word.toLowerCase());
  if (!word || at < 0) return text;
  return <>{text.slice(0, at)}<mark className="rounded-sm bg-highlight px-0.5 text-foreground">{text.slice(at, at + word.length)}</mark>{text.slice(at + word.length)}</>;
}
