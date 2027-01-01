import { Button, Cover, Disc } from "@zention/design";
import { useState } from "react";

const idea = "flex items-center gap-3 rounded-lg bg-secondary px-3.5 py-2.5";
const stage = "flex gap-2 text-sm font-medium text-secondary-foreground";

/**
 * Beside the form, and above it on a phone: a few words, and a page being written. It moves in a
 * loop (see "data-loop" in styles.css), can be paused, and stands still for who asks for less motion.
 */
export function LoginPicture() {
  const [paused, setPaused] = useState(false);
  return (
    <aside data-paused={paused || undefined} className="relative flex h-63 shrink-0 max-md:border-b flex-col gap-5 overflow-hidden bg-primary pt-8 pl-6 text-primary-foreground md:h-auto md:flex-[1.25_1_30rem] md:gap-12 md:pt-18 md:pl-16">
      <div className="grid max-w-140 gap-3.5 pr-24 md:pr-16">
        <p className="font-display text-[1.75rem] leading-8 font-bold tracking-[-0.02em] text-balance md:text-[clamp(2.25rem,3.6vw,3.75rem)] md:leading-[1.05]">Write it down, signal or not.</p>
        <p className="text-lg leading-7 text-pretty max-md:hidden">Zention opens and saves without a connection. Start a page on the train and it is still there when you get off.</p>
      </div>
      <div className="relative min-h-0 flex-1" aria-hidden="true">
        <div className="absolute inset-0 overflow-hidden rounded-tl-2xl bg-background pt-3 pr-4 pl-3 text-foreground shadow-float md:rounded-tl-[1.25rem] md:pt-6 md:pr-10 md:pl-6">
          <div className="grid content-start gap-3.5">
            <Cover scene="balcony" growth={2} preserveAspectRatio="xMidYMax slice" className="h-33 w-full rounded-xl md:aspect-16/5 md:h-auto" />
            <p className="pt-1.5 font-display text-[2rem] leading-9.5 font-bold tracking-[-0.015em]">Balcony garden</p>
            <p className="text-base leading-6.5">
              <span className="relative inline-block whitespace-nowrap">
                <span data-loop="type" className="inline-block">Tomatoes on the railing, herbs by the door.</span>
                <span data-loop="caret" className="absolute top-0.75 left-full h-5 w-0.5 bg-primary" />
              </span>
            </p>
            <div className="grid gap-2">
              <p className={idea}>
                <span className="grid w-23 shrink-0">
                  <span data-loop="first-out" className={`${stage} col-start-1 row-start-1 opacity-0`}><Disc state="third" className="text-secondary-foreground" />Shaping</span>
                  <span data-loop="first-in" className={`${stage} col-start-1 row-start-1`}><Disc state="two-thirds" className="text-secondary-foreground" />Doing</span>
                </span>
                Swap the plastic pots for clay
              </p>
              <p className={idea}>
                <span className="grid w-23 shrink-0"><span className={stage}><Disc state="third" className="text-secondary-foreground" />Shaping</span></span>
                Grow basil from seed
              </p>
            </div>
            <p className="pt-2 font-display text-xl leading-6.5 font-[650]">Before the weekend</p>
            <p className="grid gap-1.5 text-base leading-6.5"><span>Measure the railing</span><span>Buy two bags of soil</span><span>Ask upstairs about the dripping</span></p>
          </div>
        </div>
        <p className="absolute right-10 bottom-8 grid rounded-xl bg-foreground px-4.5 py-3 text-sm font-medium whitespace-nowrap text-background shadow-float max-md:hidden">
          <span data-loop="then-out" className="col-start-1 row-start-1 flex items-center gap-2.5 opacity-0">
            <svg viewBox="0 0 18 18" className="size-4.5 text-marigold"><circle cx="9" cy="9" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2.7" /></svg>
            No connection, still writing
          </span>
          <span data-loop="then-in" className="col-start-1 row-start-1 flex items-center gap-2.5"><Disc state="full" className="text-secondary" />Saved on this device</span>
        </p>
      </div>
      <Button variant="ghost" className="absolute top-4 right-4 h-11 px-4 bg-overlay text-primary-foreground hover:text-primary-foreground motion-reduce:hidden md:top-20 md:right-10" onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</Button>
    </aside>
  );
}
