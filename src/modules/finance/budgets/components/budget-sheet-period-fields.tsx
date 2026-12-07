"use client"

import { CalendarIcon } from "lucide-react"
import { Controller, type Control, type FieldErrors } from "react-hook-form"

import {
  FinanceDateField,
  formatFinanceDateLabel,
} from "@/src/modules/finance/shared/components/forms/date-field"
import {
  FinanceToggleField,
  type FinanceToggleOption,
} from "@/src/modules/finance/shared/components/forms/toggle-field"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  FINANCE_BUDGET_PERIOD_LABEL,
  FINANCE_BUDGET_PERIODS,
  type FinanceBudgetPeriod,
} from "@/src/modules/finance/shared/types/entities.types"
import type { BudgetFormValues } from "@/src/modules/finance/budgets/lib/budget-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { FieldDescription } from "@/src/shared/components/ui/field"

const PERIOD_OPTIONS: FinanceToggleOption<FinanceBudgetPeriod>[] =
  FINANCE_BUDGET_PERIODS.map((value) => ({
    value,
    label: FINANCE_BUDGET_PERIOD_LABEL[value],
  }))

export function BudgetSheetPeriodFields({
  control,
  errors,
  isCustom,
  periodStart,
  periodEnd,
  display,
}: {
  control: Control<BudgetFormValues>
  errors: FieldErrors<BudgetFormValues>
  isCustom: boolean
  periodStart: string
  periodEnd: string
  display: FinanceMoneyDisplay
}) {
  return (
    <SummarySection title="Periodo" icon={CalendarIcon}>
      <Controller
        control={control}
        name="periodType"
        render={({ field }) => (
          <FinanceToggleField
            label="Tipo"
            options={PERIOD_OPTIONS}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      {isCustom ? (
        <>
          <Controller
            control={control}
            name="periodStart"
            render={({ field }) => (
              <FinanceDateField
                label="Desde"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
          <Controller
            control={control}
            name="periodEnd"
            render={({ field }) => (
              <FinanceDateField
                label="Hasta"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </>
      ) : (
        <FieldDescription className="text-xs">
          {formatFinanceDateLabel(periodStart, display.locale)} —{" "}
          {formatFinanceDateLabel(periodEnd, display.locale)}
        </FieldDescription>
      )}
    </SummarySection>
  )
}
