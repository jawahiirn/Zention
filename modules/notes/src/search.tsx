import { useCore } from "@zention/core";
import { Button, Dialog, DialogContent, DialogDescription, DialogTitle, Input, PageRow, PhoneBarItem } from "@zention/design";
import { Search as Glass } from "lucide-react";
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
      {inBar ? <PhoneBarItem onClick={() => setOpen(true)}><Glass aria-hidden="true" />Search</PhoneBarItem> : (
        <Button variant="outline" className="min-w-0 flex-1 justify-start bg-background font-normal text-muted-foreground max-md:hidden md:max-w-105" onClick={() => setOpen(true)}>
          <Glass aria-hidden="true" /><span className="truncate">Search pages</span><span className="ml-auto text-xs max-lg:hidden">Ctrl K</span>
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="content-start max-md:h-[85dvh] md:top-24 md:w-140 md:translate-y-0">
          <DialogTitle>Search</DialogTitle>
          <DialogDescription>Titles and words of the pages on this device.</DialogDescription>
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
    <form onSubmit={(e) => { e.preventDefault(); if (results[0]) go(results[0].id); }}>
      <Input autoFocus type="search" aria-label="Search for" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
      {query.trim() && !results.length && <p className="pt-3 text-muted-foreground" role="status">Nothing found.</p>}
      <ul className="pt-2" aria-label="Found">
        {results.map(({ id, snippet }) => {
          const page = tree.get(id)!;
          return (
            <li key={id}>
              <PageRow className="h-auto py-1 pointer-coarse:h-auto" link={<button type="button" onClick={() => go(id)} />} picture={<PagePicture page={page} />}>
                <span className="block truncate">{page.title || "Untitled"}</span>
                <span className="block truncate text-xs font-normal text-muted-foreground">{snippet}</span>
              </PageRow>
            </li>
          );
        })}
      </ul>
    </form>
  );
}
