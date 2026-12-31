export type Placed = { id: string; parentId?: string | null; deleted?: boolean; createdAt?: number };

/**
 * How pages sit inside one another. Devices can move pages while offline, so a parent may not be
 * here yet, or two pages may end up inside each other. Both are shown at the top.
 */
export function pageTree<T extends Placed>(pages: T[]) {
  const byId = new Map(pages.map((p) => [p.id, p]));
  const inLoop = (page: T) => {
    const seen = new Set<string>();
    for (let next = page.parentId; next && !seen.has(next); next = byId.get(next)?.parentId) {
      if (next === page.id) return true;
      seen.add(next);
    }
    return false;
  };
  const parentOf = (page: T) => (page.parentId && !inLoop(page) ? byId.get(page.parentId) : undefined);
  /** The pages this one is inside, the nearest first. */
  const above = (page: T) => {
    const found: T[] = [];
    for (let next = parentOf(page); next && !found.includes(next); next = parentOf(next)) found.push(next);
    return found;
  };
  /** In the trash itself, or inside a page that is. */
  const trashed = (page: T) => !!page.deleted || above(page).some((p) => p.deleted);
  /** The pages directly inside `id`, or at the top, the newest first. */
  const inside = (id: string | null) => pages
    .filter((p) => p.createdAt && !trashed(p) && (parentOf(p)?.id ?? null) === id)
    .sort((a, b) => b.createdAt! - a.createdAt!);
  return { get: (id: string) => byId.get(id), above, trashed, inside };
}
