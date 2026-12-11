"use client"

import type { RefObject } from "react"

import { HeroReceivablesLine } from "@/src/modules/finance/products/components/hero/hero-receivables-line"
import { RingCenterContent } from "@/src/modules/finance/products/components/ring/ring-center"
import { FinanceRingLegend } from "@/src/modules/finance/products/components/ring/ring-legend"
import { buildRingDonut } from "@/src/modules/finance/products/lib/ring-donut"
import {
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import type { RingStackSlice } from "@/src/modules/finance/shared/lib/instruments/wallet/ring-stack"
import { DonutChart } from "@/src/shared/components/charts/donut-chart/donut-chart"

const DONUT_SIZE = 220
const DONUT_THICKNESS = 16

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
  /** Native amounts of the selected currency; the ring never converts. */
  display: FinanceMoneyDisplay
}

export function HeroRing({
  slices,
  activeKey,
  onSelect,
  center,
  isComplete,
  receivables,
  rootRef,
  display,
}: HeroRingProps) {
  const donut = buildRingDonut(slices, activeKey)
  const items = donut.segments.map((segment) => segment.item)

  return (
    <div className="flex flex-col gap-2">
      <div
        ref={rootRef}
        className="flex flex-col gap-3 px-2 sm:flex-row sm:items-center sm:gap-6"
      >
        <div className="w-full shrink-0 sm:w-[220px]">
          <DonutChart
            items={items}
            size={DONUT_SIZE}
            thickness={DONUT_THICKNESS}
            showLegend={false}
            selectedIndex={donut.activeIndex}
            onSelect={(index) => {
              const segment = donut.segments[index]
              if (segment) {
                onSelect(segment.slice.key)
              }
            }}
            valueFormat={(value) => formatFinanceMoney(value, display)}
            center={
              <span className="block w-[70%]">
                <RingCenterContent
                  label={center.label}
                  value={center.value}
                  debt={center.debt}
                  href={center.href}
                />
              </span>
            }
          />
        </div>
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
