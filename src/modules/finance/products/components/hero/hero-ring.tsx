"use client"

import type { RefObject } from "react"

import { HeroReceivablesLine } from "@/src/modules/finance/products/components/hero/hero-receivables-line"
import { RadialBarChart } from "@/src/shared/components/charts/radial-bar-chart/radial-bar-chart"

import { RingCenterContent } from "@/src/modules/finance/products/components/ring/ring-center"
import {
  ringRadialCategories,
  ringRadialMax,
} from "@/src/modules/finance/products/components/ring/ring-radial"
import { FinanceRingLegend } from "@/src/modules/finance/products/components/ring/ring-legend"
import type { RingStackSlice } from "@/src/modules/finance/shared/lib/instruments/wallet/ring-stack"

type HeroRingProps = {
  slices: RingStackSlice[]
  activeKey: string | null
  onSelect: (key: string) => void
  center: {
    label: string
    value: string
    debt: string | null
    href: string
  }
  isComplete: boolean
  receivables: string | null
  rootRef: RefObject<HTMLDivElement | null>
}

export function HeroRing({
  slices,
  activeKey,
  onSelect,
  center,
  isComplete,
  receivables,
  rootRef,
}: HeroRingProps) {
  return (
    <div className="flex flex-col gap-2">
      <div
        ref={rootRef}
        className="flex flex-col gap-3 px-2 sm:flex-row sm:items-center sm:gap-6"
      >
        <RadialBarChart
          categories={ringRadialCategories(slices)}
          legend={[]}
          max={ringRadialMax(slices)}
          activeKey={activeKey}
          animate={false}
          showLabels={false}
          onSelect={onSelect}
          centerClassName="w-2/3"
          center={
            <RingCenterContent
              label={center.label}
              value={center.value}
              debt={center.debt}
              href={center.href}
            />
          }
          className="w-full shrink-0 sm:w-44"
        />
        <FinanceRingLegend
          slices={slices}
          activeKey={activeKey}
          onSelect={onSelect}
          className="min-w-0 flex-1"
        />
      </div>
      {isComplete ? null : (
        <p className="px-2 text-xs text-muted-foreground">Balance incompleto</p>
      )}
      {receivables ? <HeroReceivablesLine amount={receivables} /> : null}
    </div>
  )
}
