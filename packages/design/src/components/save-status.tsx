import * as React from "react"
import { cn } from "cn"
import { Disc, type DiscState } from "@zention/design/components/disc"

type Saving = { deviceOnly: boolean; online: boolean; waiting: number; error: string | null; refused?: number | boolean }

/* The design's exact words. */
function describe({ deviceOnly, online, waiting, error, refused }: Saving, brief?: boolean): [DiscState, string] {
  if (deviceOnly) return ["empty", brief ? "Saved" : "Saved on this device only"]
  if (error) return ["problem", "Sync problem, will retry"]
  if (!online) return ["dashed", waiting ? `Offline, ${waiting} to send` : "Offline"]
  if (refused) return ["problem", "Some changes were not saved to the server"]
  if (waiting) return ["half", `Sending ${waiting}`]
  return ["full", "All changes synced"]
}

/** Says where the writing is now: the disc and its words. It takes what `useSyncStatus()` gives. */
function SaveStatus({ deviceOnly, online, waiting, error, refused, brief, className, ...props }: Omit<React.ComponentProps<"span">, keyof Saving> & Saving & { brief?: boolean }) {
  const [disc, words] = describe({ deviceOnly, online, waiting, error, refused }, brief)
  const failed = disc === "problem"

  return (
    <span
      data-slot="save-status"
      role="status"
      title={failed ? (error ?? undefined) : undefined}
      className={cn("inline-flex items-center gap-2 text-xs", failed ? "text-destructive" : "text-muted-foreground", className)}
      {...props}
    >
      <Disc state={disc} />
      {words}
    </span>
  )
}

export { SaveStatus }
