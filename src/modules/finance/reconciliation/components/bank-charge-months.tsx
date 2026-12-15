"use client"

import { LandmarkIcon } from "lucide-react"

import { Money } from "@/src/modules/finance/shared/components/money"
import {
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceBankCharges } from "@/src/modules/finance/shared/types/entities.types"
import { BarChart } from "@/src/shared/components/charts/bar-chart/bar-chart"
import { SummarySection } from "@/src/shared/components/data-display/summary"

type BankChargeMonthsProps = {
  charges: FinanceBankCharges
  year: string
  display: FinanceMoneyDisplay
  magnitude: (amount: string) => number
}

export function BankChargeMonths({
  charges,
  year,
  display,
  magnitude,
}: BankChargeMonthsProps) {
  return (
    <SummarySection
      title={`Total ${year}`}
      icon={LandmarkIcon}
      right={
        <span className="text-sm font-semibold tabular-nums">
          <Money value={magnitude(charges.total)} display={display} />
        </span>
      }
    >
      <BarChart
        items={charges.byMonth.map((month) => ({
          label: month.month,
          value: magnitude(month.total),
        }))}
        variant="horizontal"
        showValues
        valueGutter={96}
        valueFormat={(value) => formatFinanceMoney(value, display)}
        seriesColors={["var(--primary)", "var(--primary)"]}
        ariaLabel={`Cargos por mes ${year}`}
      />
    </SummarySection>
  )
}
