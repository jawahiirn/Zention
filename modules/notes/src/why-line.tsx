import { useCollection } from "@zention/core";
import { Button, DropdownMenuLabel, DropdownMenuSeparator, Input } from "@zention/design";
import { useState } from "react";
import { StageDisc, stageOf, type Stage } from "./stages.tsx";

/**
 * One line about why an idea moved. Each is a row of its own, so two devices moving the same idea
 * offline keep both lines.
 */
export type Move = { ideaId: string; stage: Stage; line: string; at: number };

/** The lines of every idea, the newest first. */
export function useMoves() {
  const { rows } = useCollection<Move>("moves");
  return rows.filter((m) => m.ideaId && m.line).sort((a, b) => Number(b.at) - Number(a.at));
}

export const day = (at: unknown) => new Date(Number(at)).toLocaleDateString("en-GB", { day: "numeric", month: "long" });

/** How one idea got here, shown under the stages. Nothing is shown until there is a line. */
export function History({ ideaId }: { ideaId: string }) {
  const mine = useMoves().filter((m) => m.ideaId === ideaId);
  if (!mine.length) return null;
  return (
    <>
      <DropdownMenuSeparator />
      <DropdownMenuLabel>How it got here</DropdownMenuLabel>
      <ul className="max-w-64 px-2 pb-1">
        {mine.map((m) => (
          <li key={m.id} className="flex gap-2 py-1 text-sm">
            <span className="mt-0.5"><StageDisc stage={stageOf(m.stage)} /></span>
            <span className="min-w-0 wrap-anywhere">
              <span className="block text-xs text-muted-foreground">{stageOf(m.stage)}, {day(m.at)}</span>
              {m.line}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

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
