import { formatChartValue } from "./geometry"
import type { ChartSeries } from "./types"

function joinValues(
  items: readonly { label: string; value: number }[],
  unit: string,
  limit = 12
): string {
  const visible = items.slice(0, limit).map((item) => {
    return `${item.label} ${formatChartValue(item.value)}${unit}`
  })
  const hidden = items.length - visible.length
  if (hidden > 0) {
    visible.push(`y ${hidden} más`)
  }
  return visible.join(", ")
}

/** Label with every value, or the first ones when there are too many. */
export function describeChart(
  title: string,
  items: readonly { label: string; value: number }[],
  unit = ""
): string {
  if (items.length === 0) {
    return `${title}. Sin datos.`
  }
  return `${title}. ${joinValues(items, unit)}.`
}

export function describeSeries({
  title,
  labels,
  series,
  unit = "",
}: {
  title: string
  labels: readonly string[]
  series: readonly ChartSeries[]
  unit?: string
}): string {
  if (labels.length === 0 || series.length === 0) {
    return `${title}. Sin datos.`
  }
  const values = series.map((entry) => {
    return `${entry.label}: ${joinValues(
      labels.map((label, index) => {
        return { label, value: entry.values[index] ?? 0 }
      }),
      unit,
      6
    )}`
  })
  return `${title}. ${values.join(". ")}.`
}

export function describeMatrix({
  title,
  rows,
  cols,
  values,
}: {
  title: string
  rows: readonly string[]
  cols: readonly string[]
  values: readonly (readonly number[])[]
}): string {
  const flat = values.flat().filter(Number.isFinite)
  if (flat.length === 0) {
    return `${title}. Sin datos.`
  }
  const min = Math.min(...flat)
  const max = Math.max(...flat)
  return `${title}. ${rows.length} filas por ${cols.length} columnas, de ${Math.round(min * 100)}% a ${Math.round(max * 100)}%.`
}

export function describeProgress(
  title: string,
  items: readonly { label: string; value: number }[],
  unit = ""
): string {
  if (items.length === 0) {
    return `${title}. Sin datos.`
  }
  return `${title}. ${joinValues(items, unit)}.`
}

export function progressLabel(value: number, total: number): string {
  if (!Number.isFinite(total) || total <= 0) {
    return "0%"
  }
  return `${Math.round((value / total) * 100)}%`
}
