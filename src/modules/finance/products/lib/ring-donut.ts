import type { ChartDatum } from "@/src/shared/components/charts/shared/types"

import type { RingStackSlice } from "@/src/modules/finance/shared/lib/instruments/wallet/ring-stack"

export type RingDonutModel = {
  /** Slices with something to draw, in the same order as the legend. */
  slices: RingStackSlice[]
  items: ChartDatum[]
  activeIndex: number | null
}

/**
 * One donut segment per slice, sized by its gross balance (assets plus debt),
 * the same figure the old radial rows used. Slices without a balance stay in
 * the legend but cannot paint a segment.
 */
export function buildRingDonut(
  slices: readonly RingStackSlice[],
  activeKey: string | null
): RingDonutModel {
  const drawn = slices.filter((slice) => slice.value > 0)
  const found =
    activeKey === null
      ? -1
      : drawn.findIndex((slice) => slice.key === activeKey)
  return {
    slices: drawn,
    items: drawn.map((slice) => ({
      label: slice.name,
      value: slice.value,
      color: slice.color,
    })),
    activeIndex: found >= 0 ? found : null,
  }
}
