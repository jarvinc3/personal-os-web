"use client"

import { Area, AreaChart, YAxis } from "recharts"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type { SubscriptionPricePoint } from "@/src/modules/finance/subscriptions/lib/subscription-price"
import {
  ChartContainer,
  type ChartConfig,
} from "@/src/shared/components/ui/chart"
import { cn } from "@/src/shared/lib/utils"

const PRICE_CHART_CONFIG = {
  amount: { label: "Precio", color: "var(--primary)" },
} satisfies ChartConfig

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

/**
 * Amount over time: one step per change, filled under the line. The line keeps
 * two pixels and the box keeps its height, so the sparkline reads the same in
 * the price tab.
 */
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
  // A flat series sits in the middle, as the previous fixed viewBox drew it.
  const domain: [number, number] = min === max ? [min - 1, max + 1] : [min, max]
  const middle = series[Math.floor((series.length - 1) / 2)]

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <ChartContainer
        config={PRICE_CHART_CONFIG}
        className="aspect-auto h-24 w-full"
        role="img"
        aria-label={`Precio actual ${display.currency}`}
      >
        <AreaChart
          data={series}
          margin={{ top: 6, right: 0, bottom: 6, left: 0 }}
        >
          <YAxis hide domain={domain} />
          <Area
            type="linear"
            dataKey="amount"
            stroke="var(--color-amount)"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            fill="var(--color-amount)"
            fillOpacity={0.12}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ChartContainer>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{monthLabel(series[0]!.date)}</span>
        {middle ? <span>{monthLabel(middle.date)}</span> : null}
        <span>{monthLabel(series.at(-1)!.date)}</span>
      </div>
    </div>
  )
}
