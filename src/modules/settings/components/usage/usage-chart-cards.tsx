"use client"

import {
  formatUsageCost,
  formatUsageCostAxis,
  formatUsageCount,
} from "@/src/modules/intelligence"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { BarChart } from "@/src/shared/components/charts/bar-chart/bar-chart"
import { LineChart } from "@/src/shared/components/charts/line-chart/line-chart"
import { ChartColumnIcon, CircleDollarSignIcon, CpuIcon } from "lucide-react"
import type { ReactNode } from "react"

export type UsageChartRow = {
  label: string
  calls: number
  inputTokens: number
  outputTokens: number
  costUsd: number
}

type UsageChartProps = {
  rows: UsageChartRow[]
  periodLabel: string
  xTickEvery: number
}

type UsageLocaleChartProps = UsageChartProps & {
  locale: string
}

export function UsageCallsChart({
  rows,
  periodLabel,
  xTickEvery,
  locale,
}: UsageLocaleChartProps) {
  return (
    <UsageChartCard
      title="Clasificaciones"
      description="Llamadas registradas."
      icon={ChartColumnIcon}
    >
      <BarChart
        items={rows.map((row) => ({ label: row.label, value: row.calls }))}
        showYAxis
        yAxisFormatter={(value) => formatUsageCount(value, locale)}
        valueFormat={(value) => formatUsageCount(value, locale)}
        xTickEvery={xTickEvery}
        ariaLabel={`Clasificaciones ${periodLabel}`}
        className="mx-auto w-full max-w-[420px]"
      />
    </UsageChartCard>
  )
}

export function UsageTokensChart({
  rows,
  periodLabel,
  xTickEvery,
  locale,
}: UsageLocaleChartProps) {
  return (
    <UsageChartCard
      title="Tokens"
      description="Entrada y salida enviadas al modelo."
      icon={CpuIcon}
    >
      <BarChart
        items={rows.map((row) => ({
          label: row.label,
          value: row.inputTokens,
          extra: row.outputTokens,
        }))}
        stackGap={0}
        seriesLabels={["Entrada", "Salida"]}
        seriesColors={["var(--chart-2)", "var(--chart-3)"]}
        showYAxis
        yAxisFormatter={(value) => formatUsageCount(value, locale)}
        valueFormat={(value) => formatUsageCount(value, locale)}
        xTickEvery={xTickEvery}
        ariaLabel={`Tokens de entrada y salida ${periodLabel}`}
        className="mx-auto w-full max-w-[420px]"
      />
    </UsageChartCard>
  )
}

export function UsageCostChart({
  rows,
  periodLabel,
  xTickEvery,
  locale,
}: UsageLocaleChartProps) {
  const maxCost = Math.max(...rows.map((row) => row.costUsd), 0.0001)

  return (
    <UsageChartCard
      title="Costo estimado"
      description="Lo que costó clasificar los correos, en USD."
      icon={CircleDollarSignIcon}
    >
      <LineChart
        labels={rows.map((row) => row.label)}
        series={[
          {
            label: "Costo estimado",
            color: "var(--chart-4)",
            values: rows.map((row) => row.costUsd),
          },
        ]}
        showDots={false}
        showYAxis
        yAxisFormatter={(value) => formatUsageCostAxis(value, locale)}
        valueFormat={(value) => formatUsageCost(value, locale)}
        xTickEvery={xTickEvery}
        yDomain={[0, maxCost * 1.1]}
        ariaLabel={`Costo estimado ${periodLabel}`}
        className="mx-auto w-full max-w-[420px]"
      />
    </UsageChartCard>
  )
}

type UsageChartCardProps = {
  title: string
  description: string
  icon: typeof ChartColumnIcon
  children: ReactNode
}

function UsageChartCard({
  title,
  description,
  icon,
  children,
}: UsageChartCardProps) {
  return (
    <SummarySection title={title} subtitle={description} icon={icon}>
      {children}
    </SummarySection>
  )
}
