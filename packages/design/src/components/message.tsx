import * as React from "react"
import { cn } from "cn"
import { Toast } from "radix-ui"

/**
 * A short message at the bottom about something just done, with "Undo" when it can be taken back.
 * It is read aloud, waits while the mouse or the keyboard is on it, and then leaves by itself.
 * Dark in both modes, so that marigold shows on it.
 */
function Message({ open, onOpenChange, onUndo, duration = 8000, className, children }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onUndo?: () => void
  duration?: number
  className?: string
  children: React.ReactNode
}) {
  return (
    <Toast.Provider duration={duration} swipeDirection="down" label="Message">
      <Toast.Root
        data-slot="message"
        open={open}
        onOpenChange={onOpenChange}
        className={cn(
          "flex min-h-12 items-center gap-3 rounded-lg bg-foreground py-1 pr-1 pl-4 text-sm font-medium text-background shadow-float dark:bg-popover dark:text-popover-foreground",
          "duration-quick data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-2",
          "data-[swipe=move]:translate-y-(--radix-toast-swipe-move-y) data-[swipe=end]:animate-out data-[swipe=end]:fade-out-0",
          className
        )}
      >
        <Toast.Title data-slot="message-text" className="min-w-0 flex-1 py-2">{children}</Toast.Title>
        {onUndo && (
          <Toast.Action
            altText="Undo"
            onClick={onUndo}
            className="h-9 shrink-0 cursor-pointer rounded-md px-3 font-semibold text-marigold hover:bg-marigold/15 active:bg-marigold/15 pointer-coarse:h-11"
          >
            Undo
          </Toast.Action>
        )}
      </Toast.Root>
      {/* On a phone it sits above the phone bar. */}
      <Toast.Viewport className="fixed inset-x-4 bottom-[calc(var(--spacing)*24.5+env(safe-area-inset-bottom))] z-50 mx-auto max-w-95 outline-none md:bottom-6" />
    </Toast.Provider>
  )
}

export { Message }
