import * as React from "react"
import { cn } from "cn"
import { Input } from "@zention/design/components/input"

/**
 * An input with its label above it and, when needed, one line of help below.
 * An error takes the help's place: say how to fix it. The placeholder is an example, not the label.
 */
function Field({ label, help, error, id, className, ...props }: React.ComponentProps<"input"> & { label: string; help?: string; error?: string }) {
  const made = React.useId()
  const inputId = id ?? made
  const noteId = `${inputId}-note`
  const note = error || help

  return (
    <div data-slot="field" className={cn("grid w-full gap-1.5", className)}>
      <label htmlFor={inputId} className="text-sm font-medium pointer-coarse:text-base">{label}</label>
      <Input id={inputId} aria-invalid={error ? true : undefined} aria-describedby={note ? noteId : undefined} {...props} />
      {note && (
        <p id={noteId} role={error ? "alert" : undefined} className={cn("text-xs", error ? "text-destructive" : "text-muted-foreground")}>{note}</p>
      )}
    </div>
  )
}

export { Field }
