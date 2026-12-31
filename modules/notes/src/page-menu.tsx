import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@zention/design";
import { CornerUpRight, Ellipsis, FilePlus, Trash2 } from "lucide-react";

/** What can be done with the open page. */
export function PageMenu({ onAddInside, onMove, onTrash }: { onAddInside: () => void; onMove: () => void; onTrash: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="shrink-0" aria-label="Page menu"><Ellipsis aria-hidden="true" /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onAddInside}><FilePlus aria-hidden="true" />Add a page inside</DropdownMenuItem>
        <DropdownMenuItem onSelect={onMove}><CornerUpRight aria-hidden="true" />Move to…</DropdownMenuItem>
        <DropdownMenuItem onSelect={onTrash}><Trash2 aria-hidden="true" />Move to trash</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
