"use client"

import { PiggyBankIcon } from "lucide-react"
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormTrigger,
} from "react-hook-form"

import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceToggleOption } from "@/src/modules/finance/shared/components/forms/toggle-field"
import { FinanceSuggestionRow } from "@/src/modules/finance/shared/components/forms/form-blocks"
import { CategoryMultiTrigger } from "@/src/modules/finance/shared/components/pickers/category-multi-trigger"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import type { BudgetFormValues } from "@/src/modules/finance/budgets/lib/budget-form"
import { BUDGET_ALERT_THRESHOLD_PRESETS_PCT } from "@/src/modules/finance/budgets/lib/budget-thresholds"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/src/shared/components/ui/field"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"

const THRESHOLD_OPTIONS: FinanceToggleOption<string>[] =
  BUDGET_ALERT_THRESHOLD_PRESETS_PCT.map((pct) => ({
    value: String(pct),
    label: `${pct} %`,
  }))

export function BudgetSheetLimitFields({
  control,
  errors,
  trigger,
  categoryIds,
  selectedCategories,
  baseCurrency,
  averageMonthlySpend,
  display,
  onPickCategory,
  onRemoveCategory,
  onUseSuggestedAmount,
}: {
  control: Control<BudgetFormValues>
  errors: FieldErrors<BudgetFormValues>
  trigger: UseFormTrigger<BudgetFormValues>
  categoryIds: string[]
  selectedCategories: FinanceCategory[]
  baseCurrency: string
  averageMonthlySpend: number | null
  display: FinanceMoneyDisplay
  onPickCategory: () => void
  onRemoveCategory: (categoryId: string) => void
  onUseSuggestedAmount: (amount: number) => void
}) {
  return (
    <SummarySection title="Presupuesto" icon={PiggyBankIcon}>
      <Field className="gap-1">
        <FieldLabel className="text-sm text-muted-foreground">
          Categorías
        </FieldLabel>
        <CategoryMultiTrigger
          categories={selectedCategories}
          onClick={onPickCategory}
          onRemove={onRemoveCategory}
        />
        {errors.categoryIds?.message ? (
          <FieldError>{errors.categoryIds.message}</FieldError>
        ) : null}
      </Field>
      <Controller
        control={control}
        name="amountLimit"
        render={({ field }) => (
          <FinanceMoneyField
            calculatorKey="budget-amount"
            label="Tope"
            amount={field.value}
            onAmountChange={field.onChange}
            onAmountCommit={(next) => {
              field.onChange(next)
              void trigger("amountLimit")
            }}
            onAmountBlur={field.onBlur}
            amountError={errors.amountLimit?.message}
            currency={baseCurrency}
          />
        )}
      />
      <FieldDescription className="text-xs">
        El gasto se calcula con los movimientos.
      </FieldDescription>
      {averageMonthlySpend ? (
        <FinanceSuggestionRow
          actionLabel="Usar"
          onAction={() => onUseSuggestedAmount(averageMonthlySpend)}
        >
          Gastas ~<Money value={averageMonthlySpend} display={display} />
          /mes · promedio 3 meses
        </FinanceSuggestionRow>
      ) : null}
      <Controller
        control={control}
        name="alertThresholdPct"
        render={({ field }) => (
          <Field
            data-invalid={errors.alertThresholdPct ? true : undefined}
            className="gap-1"
          >
            <FieldLabel>Avisarme al</FieldLabel>
            <ToggleGroup
              value={[field.value]}
              onValueChange={(next) => {
                if (next.length > 0) {
                  field.onChange(next[0])
                }
              }}
              variant="outline"
              size="sm"
              aria-label="Avisarme al"
            >
              {THRESHOLD_OPTIONS.map((option) => (
                <ToggleGroupItem
                  key={option.value}
                  value={option.value}
                  className="rounded-full"
                >
                  {option.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            {errors.alertThresholdPct?.message ? (
              <FieldError>{errors.alertThresholdPct.message}</FieldError>
            ) : null}
          </Field>
        )}
      />
    </SummarySection>
  )
}
