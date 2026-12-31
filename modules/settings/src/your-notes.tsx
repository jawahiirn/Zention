import { useCore } from "@zention/core";
import { Button } from "@zention/design";
import { useState } from "react";
import { OpenCopy } from "./open-copy.tsx";

const LAST = "zention.lastCopy";

/** A copy of every note in a file the person keeps. */
export function YourNotes() {
  const core = useCore();
  const [last, setLast] = useState(() => localStorage.getItem(LAST));
  const [problem, setProblem] = useState<string | null>(null);

  const save = async () => {
    setProblem(null);
    try {
      const copy = await core.makeCopy();
      const url = URL.createObjectURL(new Blob([JSON.stringify(copy)], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `zention-notes-${copy.madeAt.slice(0, 10)}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      localStorage.setItem(LAST, copy.madeAt);
      setLast(copy.madeAt);
    } catch (e) {
      setProblem(`The copy could not be made. ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  return (
    <section className="grid justify-items-start gap-3" aria-labelledby="your-notes">
      <h2 id="your-notes" className="text-lg">Your notes</h2>
      <p className="text-muted-foreground">Save every note in one file that you keep. The file is not encrypted: anyone who has it can read your notes.</p>
      <Button onClick={() => void save()}>Save a copy</Button>
      <OpenCopy />
      <p className="text-sm text-muted-foreground">{last ? `Last copy saved ${new Date(last).toLocaleString()}` : "You have not saved a copy yet."}</p>
      {problem && <p role="alert" className="text-destructive">{problem}</p>}
    </section>
  );
}
