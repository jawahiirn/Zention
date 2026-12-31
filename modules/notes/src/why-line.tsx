import { useCollection } from "@zention/core";
import { Button, Input } from "@zention/design";
import { useState } from "react";
import type { Stage } from "./stages.tsx";

/**
 * One line about why an idea moved. Each is a row of its own, so two devices moving the same idea
 * offline keep both lines.
 */
export type Move = { ideaId: string; stage: Stage; line: string; at: number };

/** Asked after a stage changes. It can always be skipped: the stage is changed already. */
export function WhyLine({ ideaId, stage, onDone }: { ideaId: string; stage: Stage; onDone: () => void }) {
  const { write } = useCollection<Move>("moves");
  const [line, setLine] = useState("");
  const save = () => {
    if (line.trim()) void write(crypto.randomUUID(), { ideaId, stage, line: line.trim(), at: Date.now() });
    onDone();
  };
  return (
    <form className="mt-2 font-sans" contentEditable={false} onSubmit={(e) => { e.preventDefault(); save(); }} onKeyDown={(e) => { if (e.key === "Escape") onDone(); }}>
      <div className="flex gap-2">
        <Input autoFocus aria-label="What changed?" placeholder="What changed?" maxLength={200} value={line} onChange={(e) => setLine(e.target.value)} />
        <Button type="submit" variant="outline">Save</Button>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Enter to save. Esc to skip, the stage is kept.</p>
    </form>
  );
}
