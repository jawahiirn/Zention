import { useCore, type Missing, type NotesCopy } from "@zention/core";
import { Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@zention/design";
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
      setSaid({ text: `Brought back: ${count(found!.missing.length)}.` });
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
            <DialogTitle>Open a copy</DialogTitle>
            <DialogDescription>
              Saved {new Date(found.copy.madeAt).toLocaleString()}. {found.missing.length ? `${count(found.missing.length)} would come back. What is on this device now stays.` : "Nothing is missing: every note in this file is already here."}
            </DialogDescription>
            <ul className="max-h-60 overflow-auto">
              {found.missing.map(({ collection, row }) => <li key={`${collection}/${row.id}`} className="truncate py-1">{typeof row.title === "string" && row.title ? row.title : "Untitled"}</li>)}
            </ul>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">{found.missing.length ? "Cancel" : "Close"}</Button></DialogClose>
              {found.missing.length > 0 && <Button disabled={busy} onClick={() => void bringBack()}>Bring back {count(found.missing.length)}</Button>}
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}

const count = (n: number) => `${n} ${n === 1 ? "note" : "notes"}`;
