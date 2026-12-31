import * as React from "react"
import { cn } from "cn"

/* How much of the wedge is filled, in sixths of the circle. */
const WEDGE = { empty: 0, third: 2, half: 3, "two-thirds": 4 }

export type DiscState = keyof typeof WEDGE | "full" | "dashed" | "problem"

/**
 * Shows how far along something is by how full it is: an idea, or saving. Never decoration.
 * Screen readers skip it, so always put the word beside it.
 */
function Disc({ state, className, ...props }: React.ComponentProps<"svg"> & { state: DiscState }) {
  return (
    <svg
      data-slot="disc"
      data-state={state}
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-4.5 shrink-0", state === "problem" ? "text-destructive" : "text-primary", className)}
      {...props}
    >
      {state === "full" ? (
        <>
          <circle cx="9" cy="9" r="8" fill="currentColor" stroke="none" />
          <path data-slot="disc-tick" d="m5.6 9.2 2.3 2.3 4.5-4.8" className="stroke-primary-foreground" strokeWidth="1.75" />
        </>
      ) : (
        <>
          <circle cx="9" cy="9" r="7.25" strokeDasharray={state === "dashed" ? "3 2.7" : undefined} />
          {state === "problem" && <path d="M9 5.2v4.6M9 12.4v.2" />}
          {state !== "problem" && state !== "dashed" && (
            /* A thick line around half the radius draws a wedge, and its length can move smoothly.
               Drawn ten times too big: Chrome measures a tiny circle too roughly. */
            <circle
              data-slot="disc-wedge"
              r="22.5" pathLength="6" transform="translate(9 9) rotate(-90) scale(0.1)"
              strokeWidth="45" strokeLinecap="butt" strokeDasharray={`${WEDGE[state]} 6`}
              className="transition-[stroke-dasharray] duration-200 motion-reduce:transition-none"
            />
          )}
        </>
      )}
    </svg>
  )
}

export { Disc }
