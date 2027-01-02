import * as React from "react"
import { cn } from "cn"

const LEAF = "M100 112H412L140 400H100L320 144C280 210 210 240 160 214C116 190 98 154 100 112Z"

/**
 * The logo: black with a white Z, and the other way round in dark mode. It never takes a theme's colours.
 * Screen readers skip it, so put the name beside it. The browser tab has the same picture in `icon.svg` and `icon-dark.svg`.
 */
function Logo({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg data-slot="logo" viewBox="0 0 512 512" aria-hidden="true" className={cn("size-6.5 shrink-0 rounded-sm", className)} {...props}>
      <rect width="512" height="512" className="fill-[#000] dark:fill-[#fff]" />
      <g transform="translate(20.48 20.48) scale(.92)" className="fill-[#fff] dark:fill-[#000]">
        <path d={LEAF} />
        <path d={LEAF} transform="rotate(180 256 256)" />
      </g>
    </svg>
  )
}

export { Logo }
