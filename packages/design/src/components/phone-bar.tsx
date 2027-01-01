import * as React from "react"
import { cn } from "cn"
import { PenLine } from "lucide-react"
import { Slot } from "radix-ui"

/**
 * The bar at the bottom of a phone: the places you go, and the one thing you start. Not shown from
 * 768px, where the sidebar is. A screen under it leaves 98px free, plus the phone's safe area.
 * Every place is the same size. The highlight behind the icon and the line under the word belong to
 * the bar, so they slide to the place you go to: see "phone-bar" in styles.css.
 */
function PhoneBar({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="phone-bar"
      aria-label="Main"
      className={cn(
        "fixed bottom-[calc(var(--spacing)*5+env(safe-area-inset-bottom))] left-1/2 z-40 flex w-max max-w-[calc(100%-1rem)] -translate-x-1/2 items-center gap-1 rounded-full border bg-popover p-1.5 text-popover-foreground shadow-float md:hidden",
        className
      )}
      {...props}
    />
  )
}

/* A place. With asChild around a NavLink, the place you are in is marked (aria-current="page"). */
function PhoneBarItem({ className, asChild = false, ...props }: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="phone-bar-item"
      className={cn(
        "relative flex h-13 w-18 shrink-0 cursor-pointer flex-col items-center gap-1.5 rounded-lg pt-1.5 text-xs/4 font-medium text-muted-foreground transition-colors duration-fill hover:text-foreground [&>svg]:size-5 [&>svg]:shrink-0",
        "aria-[current=page]:text-secondary-foreground",
        "[&>svg]:transition-transform [&>svg]:duration-fill [&>svg]:ease-settle aria-[current=page]:[&>svg]:scale-110 active:[&>svg]:scale-80",
        className
      )}
      {...props}
    />
  )
}

/* A new page. A pen, because "+" already means "add a block". */
function PhoneBarNew({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="phone-bar-new"
      aria-label="New page"
      className={cn("grid size-13 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-fill ease-settle hover:shade active:scale-92 active:shade", className)}
      {...props}
    >
      <PenLine className="size-5.5" aria-hidden="true" />
    </button>
  )
}

export { PhoneBar, PhoneBarItem, PhoneBarNew }
