import { useRef, type ReactNode } from "react";
import { Button, Disc, DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger, type DiscState } from "@zention/design";

export const STAGES = ["Spark", "Shaping", "Doing", "Done"] as const;
export type Stage = (typeof STAGES)[number];
// The disc fills as the idea moves on. It only repeats the word, for the eye.
const DISCS: Record<Stage, DiscState> = { Spark: "empty", Shaping: "third", Doing: "two-thirds", Done: "full" };

/** Anything unknown, such as a value from a newer app, reads as the first stage. */
export const stageOf = (value: unknown): Stage => STAGES.find((s) => s === value) ?? "Spark";

export const StageDisc = ({ stage }: { stage: Stage }) => <Disc state={DISCS[stage]} />;

/** The stage of one idea in a list, where the disc is enough. Press it to choose any other. */
export function StageMenu({ stage, onChange, label, children }: { stage: Stage; onChange: (stage: Stage) => void; label: string; children?: ReactNode }) {
  // After a change, the line that asks why takes the cursor, so it does not go back to the button.
  const changed = useRef(false);
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="shrink-0 [&_[data-slot=disc]]:size-5.5" aria-label={label}><StageDisc stage={stage} /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" aria-label="Stage" onCloseAutoFocus={(e) => { if (changed.current) e.preventDefault(); changed.current = false; }}>
        <DropdownMenuRadioGroup value={stage} onValueChange={(next) => { if (next !== stage) { changed.current = true; onChange(stageOf(next)); } }}>
          {STAGES.map((s) => <DropdownMenuRadioItem key={s} value={s}><StageDisc stage={s} />{s}</DropdownMenuRadioItem>)}
        </DropdownMenuRadioGroup>
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
