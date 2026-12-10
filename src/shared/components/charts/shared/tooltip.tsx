"use client"

import type { ReactElement } from "react"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/src/shared/components/ui/tooltip"
import { cn } from "@/src/shared/lib/utils"

export type ChartTooltipRow = {
  label: string
  value: string
  color: string
}

type ChartTooltipProps = {
  children: ReactElement
  label: string
  value?: string
  rows?: readonly ChartTooltipRow[]
  side?: "top" | "bottom" | "left" | "right"
  className?: string
}

/**
 * Chart label over the shared Tooltip primitive. The trigger is the SVG hit
 * area, so hover, focus and touch keep the same accessible behavior.
 */
export function ChartTooltip({
  children,
  label,
  value,
  rows,
  side = "top",
  className,
}: ChartTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} delay={0} closeDelay={0} />
      <TooltipContent
        side={side}
        sideOffset={8}
        className={cn(
          "max-w-64 flex-col items-stretch gap-1.5 text-background",
          className
        )}
      >
        <span className="text-xs font-medium">{label}</span>
        {rows ? (
          rows.map((row) => (
            <span
              key={row.label}
              className="flex items-center gap-2 text-[11px]"
            >
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-[3px]"
                style={{ backgroundColor: row.color }}
              />
              <span className="min-w-0 flex-1 truncate opacity-80">
                {row.label}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">
                {row.value}
              </span>
            </span>
          ))
        ) : (
          <span className="text-xs font-semibold tabular-nums">{value}</span>
        )}
      </TooltipContent>
    </Tooltip>
  )
}
