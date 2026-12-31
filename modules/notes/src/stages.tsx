import { useRef, type ReactNode } from "react";
import { Badge, Button, Disc, DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger, type DiscState } from "@zention/design";

export const STAGES = ["Spark", "Shaping", "Doing", "Done"] as const;
export type Stage = (typeof STAGES)[number];
// The disc fills as the idea moves on. It only repeats the word, for the eye.
const DISCS: Record<Stage, DiscState> = { Spark: "third", Shaping: "half", Doing: "two-thirds", Done: "full" };

/** Anything unknown, such as a value from a newer app, reads as the first stage. */
export const stageOf = (value: unknown): Stage => STAGES.find((s) => s === value) ?? "Spark";

export const StageDisc = ({ stage }: { stage: Stage }) => <Disc state={DISCS[stage]} />;

/** The stage of one idea. Press it to choose any other, forward or back. In a list the disc is enough. */
export function StageMenu({ stage, onChange, label = `Stage: ${stage}. Change stage`, discOnly, children }: { stage: Stage; onChange: (stage: Stage) => void; label?: string; discOnly?: boolean; children?: ReactNode }) {
  // After a change, the line that asks why takes the cursor, so it does not go back to the button.
  const changed = useRef(false);
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        {discOnly ? (
          <Button variant="ghost" size="icon" className="shrink-0" aria-label={label}><StageDisc stage={stage} /></Button>
        ) : (
          <Badge asChild variant="outline" className="min-w-20 pointer-coarse:min-h-12 cursor-pointer border-primary bg-background font-sans text-primary select-none transition-colors hover:bg-accent active:bg-accent data-[state=open]:bg-accent">
            <button type="button" contentEditable={false} aria-label={label}>
              <StageDisc stage={stage} />
              {stage}
            </button>
          </Badge>
        )}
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
