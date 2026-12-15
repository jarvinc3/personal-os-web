"use client"

import { TrashIcon, WalletIcon } from "lucide-react"
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormTrigger,
} from "react-hook-form"

import type { CardBalanceFormValues } from "@/src/modules/finance/catalog/lib/card-balance-form"
import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Button } from "@/src/shared/components/ui/button"

type CardBalanceEditSectionProps = {
  form: {
    control: Control<CardBalanceFormValues>
    errors: FieldErrors<CardBalanceFormValues>
    trigger: UseFormTrigger<CardBalanceFormValues>
  }
  cardType: FinanceCard["type"] | undefined
  title: string
  currency: string
  difference: number | null
  display: FinanceMoneyDisplay | undefined
  locale: string
  saving: boolean
  isAdding: boolean
  onOpenCurrency: (() => void) | undefined
  onAskDelete: () => void
}

export function CardBalanceEditSection({
  form,
  cardType,
  title,
  currency,
  difference,
  display,
  locale,
  saving,
  isAdding,
  onOpenCurrency,
  onAskDelete,
}: CardBalanceEditSectionProps) {
  const moneyDisplay = {
    currency,
    showCents: display?.showCents ?? true,
    compactNumbers: display?.compactNumbers ?? false,
    locale,
  }
  return (
    <SummarySection title={title} icon={WalletIcon}>
      <Controller
        control={form.control}
        name="balance"
        render={({ field }) => (
          <FinanceMoneyField
            calculatorKey="card-balance-amount"
            label="Saldo"
            amount={field.value}
            onAmountChange={field.onChange}
            onAmountCommit={(next) => {
              field.onChange(next)
              void form.trigger("balance")
            }}
            onAmountBlur={field.onBlur}
            amountError={form.errors.balance?.message}
            currency={currency}
            onCurrencyPress={onOpenCurrency}
          />
        )}
      />
      {difference !== null && difference !== 0 ? (
        <p className="px-1 text-sm text-muted-foreground">
          Ajuste{" "}
          <span className="font-medium text-foreground tabular-nums">
            <Money
              value={difference}
              display={{ ...moneyDisplay, leadingSign: true }}
            />
          </span>
        </p>
      ) : null}
      {cardType === "CREDIT" ? (
        <Controller
          control={form.control}
          name="creditLimit"
          render={({ field }) => (
            <FinanceMoneyField
              calculatorKey="card-credit-limit"
              label="Límite de crédito"
              amount={field.value}
              onAmountChange={field.onChange}
              onAmountCommit={(next) => {
                field.onChange(next)
                void form.trigger("creditLimit")
              }}
              onAmountBlur={field.onBlur}
              amountError={form.errors.creditLimit?.message}
              currency={currency}
            />
          )}
        />
      ) : null}
      {isAdding ? null : (
        <Button
          type="button"
          variant="destructive"
          disabled={saving}
          onClick={onAskDelete}
        >
          <TrashIcon className="size-4 shrink-0" />
          {`Eliminar ${currency}`}
        </Button>
      )}
    </SummarySection>
  )
}
