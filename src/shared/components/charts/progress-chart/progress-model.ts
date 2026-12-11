import { prefixSums } from "@/src/shared/components/charts/shared/geometry"
import type { ProgressItem } from "@/src/shared/components/charts/shared/types"

export type ProgressTotals = {
  total: number
  targetTotal: number
  maxValue: number
  starts: number[]
}

export function progressTotals(
  items: ProgressItem[],
  tweened: number[],
  max: number | undefined
): ProgressTotals {
  const total = max ?? (tweened.reduce((sum, value) => sum + value, 0) || 1)
  return {
    total,
    targetTotal: max ?? (items.reduce((sum, item) => sum + item.value, 0) || 1),
    maxValue: Math.max(1, ...tweened),
    starts: prefixSums(tweened),
  }
}
