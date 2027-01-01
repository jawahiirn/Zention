import { useCollection } from "@zention/core";
import { Button, Input } from "@zention/design";
import { useId, useState } from "react";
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
    <div className="mt-3 border-t pt-2 font-sans" contentEditable={false}>
      <p className="px-1 pb-1 text-xs text-muted-foreground">How it got here</p>
      <ul className="px-1">
        {mine.map((m) => (
          <li key={m.id} className="flex gap-3 text-sm">
            <span className="flex flex-col items-center gap-1 pt-0.5"><StageDisc stage={stageOf(m.stage)} /><span className="w-px flex-1 bg-border in-[li:last-child]:hidden" /></span>
            <span className="min-w-0 pb-2 wrap-anywhere">
              <span className="block text-xs text-muted-foreground">{stageOf(m.stage)}, {day(m.at)}</span>
              {m.line}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Asked after a stage changes. It can always be skipped: the stage is changed already. */
export function WhyLine({ ideaId, stage, onDone }: { ideaId: string; stage: Stage; onDone: () => void }) {
  const { write } = useCollection<Move>("moves");
  const [line, setLine] = useState("");
  const field = useId();
  const save = () => {
    if (line.trim()) void write(crypto.randomUUID(), { ideaId, stage, line: line.trim(), at: Date.now() });
    onDone();
  };
  return (
    <form className="mt-3 font-sans" contentEditable={false} onSubmit={(e) => { e.preventDefault(); save(); }} onKeyDown={(e) => { if (e.key === "Escape") onDone(); }}>
      <label htmlFor={field} className="mb-1 block text-sm font-medium">What changed?</label>
      <div className="flex gap-2 max-md:flex-col">
        <Input id={field} autoFocus data-why className="h-10 text-base focus-visible:border-primary focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:shadow-none! focus-visible:outline-primary!" maxLength={200} value={line} onChange={(e) => setLine(e.target.value)} />
        <Button type="submit" className="pointer-fine:sr-only">Save</Button>
      </div>
      <p className="mt-1 text-xs text-muted-foreground pointer-coarse:hidden">Enter to save. Esc to skip, the stage is kept.</p>
    </form>
  );
}
