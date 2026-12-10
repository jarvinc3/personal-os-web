"use client"

import { RadialBarChart } from "@/src/shared/components/charts/radial-bar-chart/radial-bar-chart"

import {
  RingCenterContent,
  ringRadialCategories,
  ringRadialMax,
} from "@/src/modules/finance/products"
import type { RingStackSlice } from "@/src/modules/finance/shared/lib/instruments/wallet/ring-stack"

type CalendarBreakdownProps = {
  slices: RingStackSlice[]
  centerValue: string
}

export function CalendarBreakdown({
  slices,
  centerValue,
}: CalendarBreakdownProps) {
  return (
    <div className="flex items-center gap-3 sm:gap-6">
      <RadialBarChart
        categories={ringRadialCategories(slices)}
        legend={[]}
        max={ringRadialMax(slices)}
        animate={false}
        showLabels={false}
        center={
          <RingCenterContent label="Al mes" value={centerValue} debt={null} />
        }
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
