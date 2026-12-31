export type Result = { id: string; snippet: string };

/** The pages whose title or words contain what was typed, with a little of the words around it. */
export function find(pages: { id: string; title?: string }[], texts: Map<string, string>, query: string): Result[] {
  const wanted = query.trim().toLowerCase();
  if (!wanted) return [];
  return pages.flatMap(({ id, title = "" }) => {
    const text = texts.get(id) ?? "";
    const at = text.toLowerCase().indexOf(wanted);
    if (at < 0 && !title.toLowerCase().includes(wanted)) return [];
    const from = Math.max(0, at - 30);
    return [{ id, snippet: at < 0 ? text.slice(0, 80) : `${from ? "…" : ""}${text.slice(from, at + wanted.length + 50)}` }];
  });
}
