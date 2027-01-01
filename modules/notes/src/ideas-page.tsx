import { useState } from "react";
import { Link } from "react-router";
import { Button, cn } from "@zention/design";
import { PagePicture } from "./covers.tsx";
import { STAGES, StageDisc, StageMenu, stageOf, type Stage } from "./stages.tsx";
import { useChangeStage } from "./use-change-stage.ts";
import { useIdeas } from "./use-ideas.ts";
import { History, useMoves, WhyLine } from "./why-line.tsx";

// What is being worked on comes first.
const ORDER: Stage[] = ["Doing", "Shaping", "Spark", "Done"];

/** All ideas in one place, by stage. Those that are done stay folded away until asked for. */
export function IdeasPage() {
  const { ideas, ready } = useIdeas();
  const [showDone, setShowDone] = useState(false);
  const changeStage = useChangeStage();
  const moves = useMoves(); // newest first
  // The idea that just moved. It is kept here, since its row moves to another stage.
  const [asking, setAsking] = useState<{ id: string; stage: Stage } | null>(null);
  const [tab, setTab] = useState<Stage | null>(null);
  if (!ready) return null;
  // A phone shows one stage at a time.
  const shown = tab ?? ORDER.find((s) => s !== "Done" && ideas.some((i) => stageOf(i.stage) === s)) ?? "Shaping";
  const done = ideas.filter((i) => stageOf(i.stage) === "Done").length;

  return (
    <article className="flex max-w-[39.5rem]! flex-col gap-6 max-md:pt-1 md:gap-7 md:pt-14">
      <h1 className="text-3xl font-bold md:text-2xl">Ideas</h1>
      {!ideas.length && <p className="text-muted-foreground">Add an idea block to a page, and it is listed here.</p>}
      <div role="group" aria-label="Show stage" className="grid grid-cols-4 gap-2 md:hidden">
        {STAGES.map((s) => (
          <Button key={s} variant="outline" className={cn("h-auto flex-col gap-1 px-1 py-2 pointer-coarse:h-auto pointer-coarse:min-h-16 pointer-coarse:text-sm", s === shown && "border-2 border-primary font-bold")} aria-pressed={s === shown} onClick={() => setTab(s)}><StageDisc stage={s} />{s}</Button>
        ))}
      </div>
      {!ideas.some((i) => stageOf(i.stage) === shown) && ideas.length > 0 && <p className="text-muted-foreground md:hidden">Nothing is at this stage.</p>}
      {ORDER.filter((stage) => stage !== "Done" || showDone || tab === "Done" || asking?.stage === "Done").map((stage) => {
        const mine = ideas.filter((i) => stageOf(i.stage) === stage);
        return mine.length > 0 && (
          <section key={stage} aria-label={stage} className={cn(stage !== shown && "max-md:hidden")}>
            <h2 className="flex items-baseline gap-2 text-lg max-md:sr-only">{stage}<span className="font-sans text-sm font-normal text-muted-foreground">{mine.length}</span></h2>
            <ul className="[&>li]:border-b">
              {mine.map((idea) => (
                <li key={idea.id} className="flex items-center gap-3 py-2">
                  <StageMenu stage={stage} label={`Stage of ${idea.text}. Change stage`} onChange={(next) => void changeStage(idea, next).then(() => { setTab(next); setAsking({ id: idea.id, stage: next }); })}>
                    <History ideaId={idea.id} />
                  </StageMenu>
                  <div className="min-w-0 flex-1">
                    {/* The page it is on stands at the right, and under the words on a phone. */}
                    <Link to={`/notes/${idea.noteId}`} className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 rounded-md hover:bg-accent active:bg-accent">
                      <span className="min-w-0 flex-1 basis-60">
                        <span className="block wrap-anywhere">{idea.text}</span>
                        <LatestLine line={moves.find((m) => m.ideaId === idea.id)?.line} />
                      </span>
                      <span className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground"><PagePicture page={idea.page} /><span className="truncate">{idea.pageTitle}</span></span>
                    </Link>
                    {asking?.id === idea.id && <WhyLine key={asking.stage} ideaId={idea.id} stage={asking.stage} onDone={() => setAsking(null)} />}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {done > 0 && <Button variant="ghost" className="self-start text-primary max-md:hidden" aria-expanded={showDone} onClick={() => setShowDone(!showDone)}><StageDisc stage="Done" />{showDone ? "Hide" : "Show"} {done} that {done === 1 ? "is" : "are"} done</Button>}
      {ideas.length > 0 && <p className="text-xs text-muted-foreground md:hidden">Tap a disc to change the stage, or the idea to open its page.</p>}
    </article>
  );
}

/** Why the idea last moved, if someone said. */
const LatestLine = ({ line }: { line?: string }) => line ? <span className="block text-sm wrap-anywhere text-muted-foreground">{line}</span> : null;
