/** Theme tokens added for charts that need more than five series. */
export const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
  "var(--chart-7)",
  "var(--chart-8)",
] as const

export const CHART_COLOR_COUNT = CHART_COLORS.length

/** Color for a series index. Explicit datum colors win over this. */
export function chartColor(index: number): string {
  const safeIndex = Number.isFinite(index) ? Math.max(0, Math.floor(index)) : 0
  return CHART_COLORS[safeIndex % CHART_COLOR_COUNT]!
}

/** Returns the datum color or the theme color for its position. */
export function resolveChartColor(
  color: string | undefined,
  index: number
): string {
  return color ?? chartColor(index)
}
