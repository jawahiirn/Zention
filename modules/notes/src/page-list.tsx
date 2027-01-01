import { PageRow } from "@zention/design";
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { PagePicture } from "./covers.tsx";
import type { Note } from "./notes-page.tsx";
import { pageTree } from "./tree.ts";

const OPEN = "zention:pages-open";

/** The pages as a tree that folds. Which are open is remembered on this device. */
export function PageList({ pages }: { pages: ({ id: string } & Partial<Note>)[] }) {
  const tree = pageTree(pages);
  const [open, setOpen] = useState(() => new Set<string>(JSON.parse(localStorage.getItem(OPEN) ?? "[]")));
  const change = (ids: string[], add: boolean) => setOpen((before) => {
    const next = new Set(before);
    for (const id of ids) if (add) next.add(id); else next.delete(id);
    localStorage.setItem(OPEN, JSON.stringify([...next]));
    return next;
  });

  // Going to a page unfolds the pages it is inside.
  const current = tree.get(useLocation().pathname.split("/")[2] ?? "");
  const path = current ? tree.above(current).map((p) => p.id).join() : "";
  useEffect(() => { if (path) change(path.split(","), true); }, [current?.id, path]);

  const rows = (parent: string | null, depth: number): React.ReactNode[] => tree.inside(parent).map((page) => {
    const some = tree.inside(page.id).length > 0;
    return (
      <li key={page.id}>
        <PageRow link={<NavLink to={`/notes/${page.id}`} />} picture={<PagePicture page={page} />} depth={depth} open={open.has(page.id)} onToggle={some ? () => change([page.id], !open.has(page.id)) : undefined}>{page.title || "Untitled"}</PageRow>
        {some && open.has(page.id) && <ul className="mt-0.5 flex flex-col gap-0.5">{rows(page.id, depth + 1)}</ul>}
      </li>
    );
  });
  return <ul className="flex flex-col gap-0.5">{rows(null, 0)}</ul>;
}
