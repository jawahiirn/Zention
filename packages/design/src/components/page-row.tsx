import * as React from "react"
import { cn } from "cn"
import { ChevronRight } from "lucide-react"
import { Slot } from "radix-ui"

/**
 * A row that opens a page, on the sidebar's ground. Give the link as `link`, such as
 * <PageRow link={<NavLink to="/x" />}>Title</PageRow>; the row of the page that is open
 * (aria-current="page", which NavLink sets) turns into a piece of the sheet.
 */
function PageRow({ link, picture, depth = 0, open, onToggle, className, children, ...props }: Omit<React.ComponentProps<"div">, "onToggle"> & {
  link?: React.ReactElement
  /** A small piece of the page's cover (give it size-5 pointer-coarse:size-8), or an icon. */
  picture?: React.ReactNode
  /** How deep inside other pages. It indents three levels, then no further. */
  depth?: number
  /** Give `onToggle` when there are pages inside, to show the arrow that folds them. */
  open?: boolean
  onToggle?: () => void
}) {
  const title = typeof children === "string" ? children : undefined

  return (
    <div
      data-slot="page-row"
      style={{ marginLeft: Math.min(depth, 3) * 20 }}
      className={cn(
        "flex h-8 min-w-0 items-center rounded-md text-sm font-medium pointer-coarse:h-12 pointer-coarse:text-base",
        "hover:bg-accent has-[:active]:bg-accent has-[[aria-current=page]]:bg-background has-[[aria-current=page]]:shadow-[inset_3px_0_0_var(--primary)]",
        className
      )}
      {...props}
    >
      <Slot.Root className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md px-2 text-left pointer-coarse:gap-3 [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-4.5 [&>svg:not([class*='size-'])]:text-muted-foreground pointer-coarse:[&>svg:not([class*='size-'])]:size-5">
        {React.cloneElement(
          link ?? <button type="button" />,
          undefined,
          picture,
          <span className="min-w-0 flex-1 truncate">{children}</span>
        )}
      </Slot.Root>
      {onToggle && (
        <button
          type="button"
          aria-expanded={open}
          aria-label={`${open ? "Hide" : "Show"} pages inside${title ? ` ${title}` : ""}`}
          onClick={onToggle}
          className="grid h-full w-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-accent active:bg-accent pointer-coarse:w-11"
        >
          <ChevronRight className={cn("size-4 transition-transform duration-quick", open && "rotate-90")} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

export { PageRow }
