import type { BlockProps } from "@zention/core";
import { Badge } from "@zention/design";

const STAGES = ["Spark", "Shaping", "Doing", "Done"];

/** A sample custom block: an idea with a stage you can move forward. */
export function IdeaBlock({ data, update, children }: BlockProps) {
  const stage = STAGES.includes(String(data.stage)) ? String(data.stage) : STAGES[0]!;
  return (
    <div className="my-2 flex items-baseline gap-3 rounded-lg bg-secondary p-3">
      <Badge asChild variant="outline" className="min-w-20 pointer-coarse:min-h-12 cursor-pointer border-primary bg-background font-sans text-primary select-none transition-colors hover:bg-accent active:bg-accent">
        <button type="button" contentEditable={false} aria-label={`Stage: ${stage}. Move to the next stage`}
          onClick={() => update({ stage: STAGES[(STAGES.indexOf(stage) + 1) % STAGES.length] })}>
          {stage}
        </button>
      </Badge>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
