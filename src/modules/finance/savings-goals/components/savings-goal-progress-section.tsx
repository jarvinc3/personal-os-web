"use client"

import { TargetIcon } from "lucide-react"
import { Controller } from "react-hook-form"

import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import { FinanceSuggestionRow } from "@/src/modules/finance/shared/components/forms/form-blocks"
import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import { Money } from "@/src/modules/finance/shared/components/money"
import { todayDateInput } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { SavingsGoalSheetState } from "@/src/modules/finance/savings-goals/hooks/use-savings-goal-sheet"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { FieldDescription } from "@/src/shared/components/ui/field"

type SavingsGoalProgressSectionProps = {
  state: SavingsGoalSheetState
}

export function SavingsGoalProgressSection({
  state,
}: SavingsGoalProgressSectionProps) {
  const { control, errors, display } = state

  return (
    <SummarySection title="Progreso" icon={TargetIcon}>
      <Controller
        control={control}
        name="targetAmount"
        render={({ field }) => (
          <FinanceMoneyField
            calculatorKey="savings-goal-target"
            label="Meta"
            amount={field.value}
            onAmountChange={field.onChange}
            onAmountCommit={(next) => {
              field.onChange(next)
              void state.trigger("targetAmount")
            }}
            onAmountBlur={field.onBlur}
            amountError={errors.targetAmount?.message}
            currency={state.currency || state.defaultCurrency}
            onCurrencyPress={() => state.openPicker("currency")}
          />
        )}
      />
      <FieldDescription className="text-xs">
        Se completa al alcanzar la meta.
      </FieldDescription>
      {state.isDedicated && state.progressAmount ? (
        <FinanceMoneyField
          calculatorKey="savings-goal-saved"
          label="Saldo de la cuenta"
          amount={state.progressAmount}
          onAmountChange={() => undefined}
          onAmountCommit={() => undefined}
          onAmountBlur={() => undefined}
          currency={state.currency || state.defaultCurrency}
          disabled
        />
      ) : null}
      {!state.isDedicated ? (
        <Controller
          control={control}
          name="currentAmount"
          render={({ field }) => (
            <FinanceMoneyField
              calculatorKey="savings-goal-saved"
              label="Ahorrado"
              amount={field.value}
              onAmountChange={field.onChange}
              onAmountCommit={(next) => {
                field.onChange(next)
                void state.trigger("currentAmount")
              }}
              onAmountBlur={field.onBlur}
              amountError={errors.currentAmount?.message}
              currency={state.currency || state.defaultCurrency}
              disabled={state.isEdit}
            />
          )}
        />
      ) : null}
      {state.isDedicated ? (
        <FieldDescription className="text-xs">
          El avance de la meta sigue el saldo de la cuenta elegida.
        </FieldDescription>
      ) : null}
      <Controller
        control={control}
        name="targetDate"
        render={({ field }) => (
          <FinanceDateField
            label="Fecha objetivo"
            value={field.value}
            onChange={field.onChange}
            minDate={todayDateInput()}
            minYear={new Date().getFullYear()}
            optional
          />
        )}
      />
      {state.suggestion ? (
        <FinanceSuggestionRow>
          <Money value={state.suggestion.monthlyAmount} display={display} />
          {` / mes · ${state.suggestion.months} meses · ${Math.round(state.suggestion.coveredPct)}% cubierto`}
        </FinanceSuggestionRow>
      ) : null}
    </SummarySection>
  )
}
