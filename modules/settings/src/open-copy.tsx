import { useCore, type Missing, type NotesCopy } from "@zention/core";
import { Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle, PageIcon, iconOf } from "@zention/design";
import { useRef, useState } from "react";

/** Choosing a saved file shows what would come back. Nothing changes until the person says so. */
export function OpenCopy() {
  const core = useCore();
  const input = useRef<HTMLInputElement>(null);
  const [found, setFound] = useState<{ copy: NotesCopy; missing: Missing[] } | null>(null);
  const [said, setSaid] = useState<{ text: string; bad?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const why = (e: unknown) => ({ text: e instanceof Error ? e.message : String(e), bad: true });

  const read = async (file: File) => {
    setSaid(null);
    try { setFound(await core.readCopy(await file.text())); } catch (e) { setSaid(why(e)); }
  };
  const bringBack = async () => {
    setBusy(true);
    try {
      await core.restoreCopy(found!.copy);
      setSaid({ text: `Brought back: ${count(pagesIn(found!.missing).length)}.` });
    } catch (e) {
      setSaid(why(e));
    }
    setBusy(false);
    setFound(null);
  };

  return (
    <>
      <Button variant="outline" onClick={() => input.current!.click()}>Open a copy</Button>
      <input ref={input} type="file" accept=".json,application/json" className="hidden" aria-label="Copy file"
        onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void read(file); }} />
      {said && <p role="alert" className={said.bad ? "text-destructive" : "text-muted-foreground"}>{said.text}</p>}
      <Dialog open={found !== null} onOpenChange={(open) => { if (!open) setFound(null); }}>
        {found && (
          <DialogContent>
            <DialogTitle>Bring back your copy from {new Date(found.copy.madeAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}?</DialogTitle>
            <DialogDescription>
              {found.missing.length ? "Pages you have now stay. Nothing is replaced." : "Nothing is missing: everything in this file is already here."}
            </DialogDescription>
            {pagesIn(found.missing).length > 0 && (
              <>
                <p className="text-sm text-muted-foreground">{count(pagesIn(found.missing).length)} {pagesIn(found.missing).length === 1 ? "comes" : "come"} back</p>
                <ul className="max-h-60 overflow-auto">
                  {pagesIn(found.missing).map(({ row }) => (
                    <li key={row.id} className="flex items-center gap-3 py-1.5">
                      <PageIcon icon={iconOf(row as { id: string; icon?: string })} className="size-8" />
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{typeof row.title === "string" && row.title ? row.title : "Untitled"}</span>
                        <span className="block text-xs text-muted-foreground">Not on this device any more</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">{found.missing.length ? "Cancel" : "Close"}</Button></DialogClose>
              {found.missing.length > 0 && <Button disabled={busy} onClick={() => void bringBack()}>Bring back {pagesIn(found.missing).length ? count(pagesIn(found.missing).length) : "what is missing"}</Button>}
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}

/** A copy holds other things too, such as ideas; they come back with their pages. */
const pagesIn = (missing: Missing[]) => missing.filter((m) => m.collection === "notes.items");
const count = (n: number) => `${n} ${n === 1 ? "page" : "pages"}`;
