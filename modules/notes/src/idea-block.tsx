import type { BlockProps } from "@zention/core";
import { StageMenu, stageOf } from "./stages.tsx";

/** A sample custom block: an idea with a stage. */
export function IdeaBlock({ data, update, children }: BlockProps) {
  return (
    <div className="my-2 flex items-baseline gap-3 rounded-lg bg-secondary p-3">
      <StageMenu stage={stageOf(data.stage)} onChange={(stage) => update({ stage })} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
