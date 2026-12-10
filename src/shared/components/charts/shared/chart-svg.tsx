import type { ReactNode } from "react"

import { cn } from "@/src/shared/lib/utils"

type ChartSvgProps = {
  viewBox: string
  label: string
  interactive?: boolean
  className?: string
  children: ReactNode
}

/**
 * Responsive SVG surface. The viewBox fits the container width; the height
 * follows the chart proportions.
 */
export function ChartSvg({
  viewBox,
  label,
  interactive = true,
  className,
  children,
}: ChartSvgProps) {
  return (
    <svg
      viewBox={viewBox}
      role={interactive ? "group" : "img"}
      aria-label={label}
      className={cn(
        "block h-auto w-full max-w-full min-w-0 overflow-visible",
        className
      )}
    >
      {children}
    </svg>
  )
}
