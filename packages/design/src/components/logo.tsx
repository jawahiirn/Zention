import * as React from "react"
import { cn } from "cn"

/**
 * The logo: an evening sun whose light becomes lines of writing. White on black, and the other way round in dark mode.
 * It never takes a theme's colours. Screen readers skip it, so put the name beside it.
 * The same picture is in `icon.svg`, for the installed app. The browser tab has a simpler one, in `tab.svg` and `tab-dark.svg`.
 */
function Logo({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg data-slot="logo" viewBox="0 0 512 512" aria-hidden="true" className={cn("size-6.5 shrink-0 rounded-sm", className)} {...props}>
      <rect width="512" height="512" className="fill-[#000] dark:fill-[#fff]" />
      <g className="fill-[#fff] dark:fill-[#000]">
        <path d="M80 244A176 176 0 0 1 432 244Z" />
        <rect x="80" y="270" width="352" height="34" rx="17" />
        <rect x="132" y="330" width="248" height="34" rx="17" />
        <rect x="192" y="390" width="128" height="34" rx="17" />
      </g>
    </svg>
  )
}

export { Logo }
