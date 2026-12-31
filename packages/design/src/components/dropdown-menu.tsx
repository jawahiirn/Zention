import * as React from "react"
import { cn } from "cn"
import { DropdownMenu as Menu } from "radix-ui"

/* A menu that opens from a button: <DropdownMenuTrigger asChild><Button>…</Button></DropdownMenuTrigger>. */
const DropdownMenu = Menu.Root
const DropdownMenuTrigger = Menu.Trigger
const DropdownMenuRadioGroup = Menu.RadioGroup

/* A row of a menu: 32px high with a mouse, 48px for touch. */
const row =
  "relative flex min-h-8 cursor-default items-center gap-2 rounded-md px-2 text-sm font-medium outline-none select-none pointer-coarse:min-h-12 pointer-coarse:text-base data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5 pointer-coarse:[&_svg:not([class*='size-'])]:size-5"

function DropdownMenuContent({ className, sideOffset = 4, ...props }: React.ComponentProps<typeof Menu.Content>) {
  return (
    <Menu.Portal>
      <Menu.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        collisionPadding={8}
        className={cn(
          "z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-48 overflow-y-auto rounded-lg border bg-popover p-1.5 text-popover-foreground shadow-float duration-quick data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0",
          className
        )}
        {...props}
      />
    </Menu.Portal>
  )
}

function DropdownMenuItem({ className, variant = "default", ...props }: React.ComponentProps<typeof Menu.Item> & { variant?: "default" | "destructive" }) {
  return <Menu.Item data-slot="dropdown-menu-item" data-variant={variant} className={cn(row, "data-[variant=destructive]:text-destructive", className)} {...props} />
}

/* One choice of several. The chosen one has a line in primary, not only another colour. */
function DropdownMenuRadioItem({ className, ...props }: React.ComponentProps<typeof Menu.RadioItem>) {
  return (
    <Menu.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(row, "data-[state=checked]:bg-secondary data-[state=checked]:text-secondary-foreground data-[state=checked]:shadow-[inset_3px_0_0_var(--primary)]", className)}
      {...props}
    />
  )
}

function DropdownMenuLabel({ className, ...props }: React.ComponentProps<typeof Menu.Label>) {
  return <Menu.Label data-slot="dropdown-menu-label" className={cn("px-2 pt-2 pb-1 text-xs text-muted-foreground", className)} {...props} />
}

function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<typeof Menu.Separator>) {
  return <Menu.Separator data-slot="dropdown-menu-separator" className={cn("-mx-1.5 my-1.5 h-px bg-border", className)} {...props} />
}

export { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuLabel, DropdownMenuSeparator }
