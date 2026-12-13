import type { ChartDatum } from "@/src/shared/components/charts/shared/types"

import type { RingStackSlice } from "@/src/modules/finance/shared/lib/instruments/wallet/ring-stack"

export type RingDonutSegment = {
  slice: RingStackSlice
  item: ChartDatum
}

export type RingDonutModel = {
  /** Segments with something to draw, in the same order as the legend. */
  segments: RingDonutSegment[]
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
  const segments = slices
    .filter((slice) => slice.value > 0)
    .map((slice) => ({
      slice,
      item: {
        label: slice.name,
        value: slice.value,
        color: slice.color,
      },
    }))
  const matchedIndex =
    activeKey === null
      ? -1
      : segments.findIndex((segment) => segment.slice.key === activeKey)
  return {
    segments,
    activeIndex: matchedIndex >= 0 ? matchedIndex : null,
  }
}
