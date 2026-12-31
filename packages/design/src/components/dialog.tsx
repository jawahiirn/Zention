import * as React from "react"
import { cn } from "cn"
import { Dialog as Primitive } from "radix-ui"

/*
 * Asks one question before something that is hard to undo: the title is the question, the text says
 * what happens, the button repeats the verb. When there is an undo, show a Message instead.
 * On a phone it rises from the bottom and its buttons are full width.
 */
const Dialog = Primitive.Root
const DialogTrigger = Primitive.Trigger
const DialogClose = Primitive.Close

function DialogContent({ className, children, ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay
        data-slot="dialog-overlay"
        className="fixed inset-0 z-50 bg-overlay duration-quick data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
      />
      <Primitive.Content
        data-slot="dialog-content"
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 grid max-h-[85dvh] gap-2 overflow-y-auto rounded-t-xl border bg-popover p-6 pb-[calc(var(--spacing)*6+env(safe-area-inset-bottom))] text-popover-foreground shadow-float",
          "duration-sheet data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom",
          "md:inset-auto md:top-1/2 md:left-1/2 md:w-95 md:max-w-[calc(100%-2rem)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-xl md:pb-6",
          "md:duration-quick md:data-[state=closed]:fade-out-0 md:data-[state=closed]:slide-out-to-bottom-0 md:data-[state=open]:fade-in-0 md:data-[state=open]:slide-in-from-bottom-0",
          className
        )}
        {...props}
      >
        {children}
      </Primitive.Content>
    </Primitive.Portal>
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof Primitive.Title>) {
  return <Primitive.Title data-slot="dialog-title" className={cn("font-display text-lg font-[650]", className)} {...props} />
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof Primitive.Description>) {
  return <Primitive.Description data-slot="dialog-description" className={cn("text-sm text-muted-foreground", className)} {...props} />
}

/* Put Cancel first: on a phone it goes under the main button. */
function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-footer" className={cn("mt-4 flex flex-col-reverse gap-2 *:w-full md:flex-row md:justify-end md:*:w-auto", className)} {...props} />
}

export { Dialog, DialogTrigger, DialogClose, DialogContent, DialogTitle, DialogDescription, DialogFooter }
