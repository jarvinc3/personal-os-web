"use client"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { SubscriptionPricePoint } from "@/src/modules/finance/subscriptions/lib/subscription-price"
import { AreaChart } from "@/src/shared/components/charts/area-chart/area-chart"
import { cn } from "@/src/shared/lib/utils"

const MONTH_SHORT = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
] as const

function monthLabel(date: string): string {
  const [year, month] = date.split("-")
  const index = Number(month) - 1
  const name = MONTH_SHORT[index] ?? ""
  return `${name} ${year?.slice(2) ?? ""}`
}

type SubscriptionPriceChartProps = {
  series: readonly SubscriptionPricePoint[]
  display: FinanceMoneyDisplay
  className?: string
}

export function SubscriptionPriceChart({
  series,
  display,
  className,
}: SubscriptionPriceChartProps) {
  if (series.length === 0) {
    return null
  }
  const amounts = series.map((point) => point.amount)
  const max = Math.max(...amounts)
  const min = Math.min(...amounts)
  // Una serie plana queda al centro.
  const domain: [number, number] = min === max ? [min - 1, max + 1] : [min, max]
  const first = series[0]!
  const latest = series.at(-1)!
  const middle = series[Math.floor((series.length - 1) / 2)]

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <AreaChart
        labels={series.map((point) => monthLabel(point.date))}
        series={[
          {
            label: "Precio",
            color: "var(--primary)",
            values: series.map((point) => point.amount),
          },
        ]}
        height={96}
        paddingX={0}
        showGrid={false}
        showLabels={false}
        showDots={false}
        yDomain={domain}
        ariaLabel={`Precio actual ${formatFinanceMoney(latest.amount, display)}`}
        className="w-full"
      />
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{monthLabel(first.date)}</span>
        {middle ? <span>{monthLabel(middle.date)}</span> : null}
        <span>{monthLabel(latest.date)}</span>
      </div>
    </div>
  )
}
