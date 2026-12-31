import { Button, Dialog, DialogContent, DialogDescription, DialogTitle } from "@zention/design";
import type { Note } from "./notes-page.tsx";
import { pageTree } from "./tree.ts";

/** Where a page can go: the top, or inside any page that is not itself or inside it. */
export function MoveDialog({ id, pages, open, onOpenChange, onMove }: {
  id: string;
  pages: ({ id: string } & Partial<Note>)[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMove: (parentId: string | null) => void;
}) {
  const tree = pageTree(pages);
  const page = tree.get(id);
  if (!page) return null;
  const parent = tree.above(page)[0]?.id ?? null;
  const targets = pages
    .filter((p) => p.createdAt && !tree.trashed(p) && p.id !== id && !tree.above(p).some((a) => a.id === id))
    .sort((a, b) => b.createdAt! - a.createdAt!);
  const choose = (target: string | null) => { onMove(target); onOpenChange(false); };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Move “{page.title || "Untitled"}” to…</DialogTitle>
        <DialogDescription>{parent || targets.length ? "The pages inside it move with it." : "There is no other page to move it into."}</DialogDescription>
        <ul className="flex flex-col">
          {parent && <li><Button variant="ghost" className="w-full justify-start" onClick={() => choose(null)}>The top</Button></li>}
          {targets.filter((p) => p.id !== parent).map((p) => <li key={p.id}><Button variant="ghost" className="w-full justify-start" onClick={() => choose(p.id)}><span className="truncate">{p.title || "Untitled"}</span></Button></li>)}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
