import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@zention/design";
import { CornerUpRight, Ellipsis, FilePlus, Image, Shapes, Star, Trash2, X } from "lucide-react";

/** What can be done with the open page. */
export function PageMenu({ title, favourite, onFavourite, onAddInside, onMove, onCover, onIcon, onTrash }: { title: string; onIcon: () => void; onCover: () => void; favourite: boolean; onFavourite: () => void; onAddInside: () => void; onMove: () => void; onTrash: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="shrink-0" aria-label="Page menu"><Ellipsis aria-hidden="true" /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" data-sheet>
        {/* A phone shows this as a sheet from the bottom, named for the page. */}
        <div className="flex items-center gap-2 md:hidden">
          <DropdownMenuLabel className="mr-auto min-w-0 truncate font-display text-lg font-bold text-foreground">{title}</DropdownMenuLabel>
          <DropdownMenuItem aria-label="Close"><X aria-hidden="true" /></DropdownMenuItem>
        </div>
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
