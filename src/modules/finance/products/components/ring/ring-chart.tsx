"use client"

import type { KeyboardEvent } from "react"

import { RingArc } from "@/src/modules/finance/products/components/ring/ring-arc"
import { RingCenter } from "@/src/modules/finance/products/components/ring/ring-center"
import {
  DEBT_ARC_OPACITY,
  TRACK_OPACITY,
  UNMEASURED_TRACK_OPACITY,
  ringLayout,
  sliceGeometry,
} from "@/src/modules/finance/products/lib/ring-geometry"
import type { RingStackSlice } from "@/src/modules/finance/shared/lib/instruments/wallet/ring-stack"
import { cn } from "@/src/shared/lib/utils"

function ringLabel(slice: RingStackSlice): string {
  if (!slice.debtLabel) {
    return `${slice.name}, ${slice.percentLabel}`
  }
  return `${slice.name}, ${slice.percentLabel}, deuda ${slice.debtLabel}`
}

function isActivationKey(event: KeyboardEvent<SVGGElement>): boolean {
  return event.key === "Enter" || event.key === " "
}

type FinanceRingChartProps = {
  slices: RingStackSlice[]
  activeKey: string | null
  onSelect: (key: string) => void
  centerLabel: string
  centerValue: string
  /** Debt line under the value, null when the selected ring owes nothing. */
  centerDebt: string | null
  /** When set, the centre value opens the net-worth breakdown. */
  centerHref?: string
  className?: string
}

export function FinanceRingChart({
  slices,
  activeKey,
  onSelect,
  centerLabel,
  centerValue,
  centerDebt,
  centerHref,
  className,
}: FinanceRingChartProps) {
  const ringCount = slices.length
  const hasAssets = slices.some((slice) => slice.assetsValue > 0)
  const hasDebt = slices.some((slice) => slice.debtValue > 0)
  // Debts only get their own left half when both groups exist; alone, they use
  // the full gauge so the chart stays compact.
  const showsBothGroups = hasAssets && hasDebt
  const layout = ringLayout({ ringCount, showsBothGroups })

  return (
    <div className={cn("relative", className)}>
      <svg
        viewBox={`${layout.chartLeft} ${-layout.outerEdge} ${layout.chartWidth} ${layout.outerEdge * 2}`}
        role="group"
        aria-label={`Anillos de balance. ${centerLabel}: ${centerValue}`}
        className="h-auto w-full"
      >
        {slices.map((slice, index) => {
          const isActive = slice.key === activeKey
          const arc = sliceGeometry({
            index,
            ringCount,
            assetsPercent: slice.assetsPercent,
            debtPercent: slice.debtPercent,
            isActive,
            showsBothGroups,
            gaugeSweep: layout.gaugeSweep,
          })
          const trackOpacity =
            slice.value > 0 ? TRACK_OPACITY : UNMEASURED_TRACK_OPACITY
          return (
            <g
              key={slice.key}
              role="button"
              tabIndex={0}
              aria-pressed={isActive}
              aria-label={ringLabel(slice)}
              className="cursor-pointer outline-none focus-visible:opacity-70"
              onClick={() => onSelect(slice.key)}
              onKeyDown={(event) => {
                if (!isActivationKey(event)) {
                  return
                }
                event.preventDefault()
                onSelect(slice.key)
              }}
            >
              <RingArc
                d={arc.track}
                color={slice.color}
                thickness={arc.thickness}
                opacity={trackOpacity}
              />
              {arc.showsDebtTrack ? (
                <RingArc
                  d={arc.debtTrack}
                  color={slice.color}
                  thickness={arc.thickness}
                  opacity={trackOpacity}
                />
              ) : null}
              {arc.showsDebtArc ? (
                <RingArc
                  d={arc.debtArc}
                  color={slice.color}
                  thickness={arc.thickness}
                  opacity={DEBT_ARC_OPACITY}
                />
              ) : null}
              {arc.showsAssetsArc ? (
                <RingArc
                  d={arc.assetsArc}
                  color={slice.color}
                  thickness={arc.thickness}
                  opacity={1}
                />
              ) : null}
            </g>
          )
        })}
      </svg>
      <RingCenter
        leftPercent={layout.centreLeftPercent}
        widthPercent={layout.centreWidthPercent}
        label={centerLabel}
        value={centerValue}
        debt={centerDebt}
        href={centerHref}
      />
    </div>
  )
}
