import type { BlockProps } from "@zention/core";
import { Button, cn } from "@zention/design";
import { ChevronDown, X } from "lucide-react";
import { useRef, useState } from "react";
import { STAGES, StageDisc, stageOf } from "./stages.tsx";
import { History, WhyLine } from "./why-line.tsx";

/** A sample custom block: an idea with a stage. Pressing the stage opens how it got there. */
export function IdeaBlock({ data, update, children }: BlockProps) {
  const [open, setOpen] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const stage = stageOf(data.stage);
  const id = typeof data.id === "string" ? data.id : null;
  return (
    <>
    {/* Behind the sheet a phone shows. A press on it closes the sheet, as Esc does. */}
    {open && <div className="fixed inset-0 z-50 bg-overlay md:hidden" contentEditable={false} aria-hidden="true" onClick={() => setOpen(false)} />}
    {/* The idea's words stay in the same place, open or closed, so the editor keeps its cursor. */}
    <div ref={card} className={cn("my-2 rounded-lg border p-3 focus-within:bg-secondary", stage === "Doing" && "border-transparent bg-secondary", open && "relative bg-card p-5 shadow-float focus-within:bg-card max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-50 max-md:m-0 max-md:max-h-[85dvh] max-md:overflow-y-auto max-md:rounded-t-xl max-md:rounded-b-none")} onKeyDown={(e) => { if (open && e.key === "Escape") setOpen(false); }}>
      <div className="flex items-center gap-2 max-md:flex-col max-md:items-start">
        {!open && (
          <Button variant="ghost" size="sm" className="h-7 min-w-30 justify-start font-sans text-primary select-none pointer-coarse:min-h-12 max-md:-my-3 max-md:min-w-0 max-md:px-0 max-md:has-[>svg]:px-0" contentEditable={false} aria-expanded={false} aria-label={`Stage: ${stage}. Change stage`} onClick={() => setOpen(true)}>
            <StageDisc stage={stage} />
            {stage}
            <ChevronDown aria-hidden="true" />
          </Button>
        )}
        <div className={cn("min-w-0 flex-1 max-md:w-full", open && "font-semibold max-md:pr-12")}>{children}</div>
      </div>
      {open && (
        <Button variant="ghost" size="icon" className="absolute top-2 right-2 select-none md:hidden" contentEditable={false} aria-label="Close" onClick={() => setOpen(false)}><X aria-hidden="true" /></Button>
      )}
      {open && (
        <div className="mt-3 font-sans select-none" contentEditable={false}>
          <div role="group" aria-label="Stage" className="grid grid-cols-4 gap-2">
            {STAGES.map((s) => (
              <Button key={s} variant="outline" className={cn("h-auto min-h-9 flex-col gap-1 px-1 py-2 md:flex-row md:py-1 pointer-coarse:h-auto pointer-coarse:min-h-16 pointer-coarse:text-sm md:pointer-coarse:min-h-12", s === stage && "border-2 border-primary font-bold")} aria-pressed={s === stage} onClick={() => { update({ stage: s }); card.current?.querySelector<HTMLInputElement>("[data-why]")?.focus(); }}>
                <StageDisc stage={s} />
                {s}
              </Button>
            ))}
          </div>
          {id && <WhyLine ideaId={id} stage={stage} onDone={() => setOpen(false)} />}
          {id && <History ideaId={id} />}
        </div>
      )}
    </div>
    </>
  );
}
