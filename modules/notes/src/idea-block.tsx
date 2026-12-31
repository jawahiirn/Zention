import type { BlockProps } from "@zention/core";
import { useState } from "react";
import { StageMenu, stageOf, type Stage } from "./stages.tsx";
import { History, WhyLine } from "./why-line.tsx";

/** A sample custom block: an idea with a stage. */
export function IdeaBlock({ data, update, children }: BlockProps) {
  const [asking, setAsking] = useState<Stage | null>(null);
  return (
    <div className="my-2 flex items-baseline gap-3 rounded-lg bg-secondary p-3">
      <StageMenu stage={stageOf(data.stage)} onChange={(stage) => { update({ stage }); setAsking(stage); }}>
        {typeof data.id === "string" && <History ideaId={data.id} />}
      </StageMenu>
      <div className="min-w-0 flex-1">
        {children}
        {asking && typeof data.id === "string" && <WhyLine key={asking} ideaId={data.id} stage={asking} onDone={() => setAsking(null)} />}
      </div>
    </div>
  );
}
