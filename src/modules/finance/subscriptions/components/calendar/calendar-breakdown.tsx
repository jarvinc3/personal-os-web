"use client"

import type { ComponentProps } from "react"

import { FinanceRingChart } from "@/src/modules/finance/products"

const NO_SLICE: string | null = null

type CalendarBreakdownProps = {
  slices: ComponentProps<typeof FinanceRingChart>["slices"]
  centerValue: string
}

export function CalendarBreakdown({
  slices,
  centerValue,
}: CalendarBreakdownProps) {
  return (
    <div className="flex items-center gap-3 sm:gap-6">
      <FinanceRingChart
        slices={slices}
        activeKey={NO_SLICE}
        onSelect={() => undefined}
        centerLabel="Al mes"
        centerValue={centerValue}
        centerDebt={null}
        className="w-2/5 shrink-0 sm:w-40"
      />
      <ul className="flex min-w-0 flex-1 flex-col gap-1">
        {slices.map((slice) => (
          <li
            key={slice.key}
            className="flex min-w-0 items-center gap-2 text-sm"
          >
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: slice.color }}
              aria-hidden
            />
            <span className="min-w-0 flex-1 truncate">{slice.name}</span>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {slice.percentLabel}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
