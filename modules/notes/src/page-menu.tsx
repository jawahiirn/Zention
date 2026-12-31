import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@zention/design";
import { CornerUpRight, Ellipsis, FilePlus, Image, Shapes, Star, Trash2 } from "lucide-react";

/** What can be done with the open page. */
export function PageMenu({ favourite, onFavourite, onAddInside, onMove, onCover, onIcon, onTrash }: { onIcon: () => void; onCover: () => void; favourite: boolean; onFavourite: () => void; onAddInside: () => void; onMove: () => void; onTrash: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="shrink-0" aria-label="Page menu"><Ellipsis aria-hidden="true" /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onFavourite}><Star aria-hidden="true" />{favourite ? "Remove from favourites" : "Add to favourites"}</DropdownMenuItem>
        <DropdownMenuItem onSelect={onAddInside}><FilePlus aria-hidden="true" />Add a page inside</DropdownMenuItem>
        <DropdownMenuItem onSelect={onMove}><CornerUpRight aria-hidden="true" />Move to…</DropdownMenuItem>
        <DropdownMenuItem onSelect={onIcon}><Shapes aria-hidden="true" />Change icon</DropdownMenuItem>
        <DropdownMenuItem onSelect={onCover}><Image aria-hidden="true" />Change cover</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onTrash}><Trash2 aria-hidden="true" />Move to trash</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
