"use client"

import { PiggyBankIcon } from "lucide-react"
import { Controller, type Control, type FieldErrors } from "react-hook-form"

import {
  FinanceToggleField,
  type FinanceToggleOption,
} from "@/src/modules/finance/shared/components/forms/toggle-field"
import {
  FINANCE_BUDGET_ROLLOVER_LABEL,
  FINANCE_BUDGET_ROLLOVERS,
  type FinanceBudgetRollover,
} from "@/src/modules/finance/shared/types/entities.types"
import type { BudgetFormValues } from "@/src/modules/finance/budgets/lib/budget-form"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { FieldLabel } from "@/src/shared/components/ui/field"
import { Switch } from "@/src/shared/components/ui/switch"

const ROLLOVER_OPTIONS: FinanceToggleOption<FinanceBudgetRollover>[] =
  FINANCE_BUDGET_ROLLOVERS.map((value) => ({
    value,
    label: FINANCE_BUDGET_ROLLOVER_LABEL[value],
  }))

export function BudgetSheetOptionsFields({
  control,
  includeChildrenId,
  recurringId,
}: {
  control: Control<BudgetFormValues>
  includeChildrenId: string
  recurringId: string
}) {
  return (
    <SummarySection title="Opciones" icon={PiggyBankIcon}>
      <Controller
        control={control}
        name="includeChildren"
        render={({ field }) => (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-3 py-2.5">
            <FieldLabel htmlFor={includeChildrenId} className="text-sm">
              Incluir subcategorías
            </FieldLabel>
            <Switch
              id={includeChildrenId}
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          </div>
        )}
      />
      <Controller
        control={control}
        name="recurring"
        render={({ field }) => (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-3 py-2.5">
            <FieldLabel htmlFor={recurringId} className="text-sm">
              Repetir cada periodo
            </FieldLabel>
            <Switch
              id={recurringId}
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          </div>
        )}
      />
      <Controller
        control={control}
        name="rollover"
        render={({ field }) => (
          <FinanceToggleField
            label="Arrastre"
            options={ROLLOVER_OPTIONS}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
    </SummarySection>
  )
}
