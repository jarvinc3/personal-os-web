"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"

import {
  cardBalanceSchemaWithLimit,
  type CardBalanceFormValues,
} from "@/src/modules/finance/catalog/lib/card-balance-form"
import {
  cardBalanceFormValues,
  initialCardBalanceMode,
  type CardBalanceMode,
} from "@/src/modules/finance/catalog/lib/card-balance-values"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useDiscardChanges } from "@/src/modules/finance/shared/hooks/forms/use-discard-changes"
import { nextUnusedCurrency } from "@/src/modules/finance/shared/lib/catalog/catalog-payloads"
import { buildFinanceCurrencyOptions } from "@/src/modules/finance/shared/lib/currency/finance-currency"
import { financeMoneyDifference } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"
import { usePicker } from "@/src/shared/hooks/use-picker"

type CardBalanceFormInput = {
  card: FinanceCard | null
  defaultCurrency: string
  onOpenChange: (open: boolean) => void
}

export function useCardBalanceForm({
  card,
  defaultCurrency,
  onOpenChange,
}: CardBalanceFormInput) {
  const { config: financeConfig, formatLocale } = useFinanceEnabled()
  const [mode, setMode] = useState<CardBalanceMode>(() =>
    initialCardBalanceMode(card, defaultCurrency)
  )
  const existingCurrencies = (card?.balances ?? []).map((item) => item.currency)
  const allowedCurrencies = buildFinanceCurrencyOptions(
    defaultCurrency,
    financeConfig.trackedCurrencies
  )
  const canAddCurrency = allowedCurrencies.some(
    (code) => !existingCurrencies.some((used) => used.toUpperCase() === code)
  )
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    trigger,
    formState: { errors, isDirty },
  } = useForm<CardBalanceFormValues>({
    resolver: zodResolver(cardBalanceSchemaWithLimit(card?.type === "CREDIT")),
    defaultValues: cardBalanceFormValues(card, mode),
  })
  const { requestOpenChange, discardChangesDialog } = useDiscardChanges({
    isDirty,
    onOpenChange,
  })
  const selectedCurrency = useWatch({ control, name: "currency" })
  const balanceValue = useWatch({ control, name: "balance" })
  const storedBalance =
    mode.kind === "edit"
      ? ((card?.balances ?? []).find(
          (item) => item.currency.toUpperCase() === mode.currency.toUpperCase()
        )?.balance ?? null)
      : null
  const difference = financeMoneyDifference(storedBalance, balanceValue)
  const { picker, openPicker, closeHandlerFor } = usePicker<
    "none" | "currency"
  >("none")

  function selectExisting(currency: string): void {
    const nextMode: CardBalanceMode = { kind: "edit", currency }
    setMode(nextMode)
    reset(cardBalanceFormValues(card, nextMode))
  }

  function startAdd(): void {
    const nextMode: CardBalanceMode = {
      kind: "add",
      currency: nextUnusedCurrency(
        existingCurrencies,
        defaultCurrency,
        financeConfig.trackedCurrencies
      ),
    }
    setMode(nextMode)
    reset(cardBalanceFormValues(card, nextMode))
  }

  return {
    control,
    errors,
    trigger,
    setValue,
    handleSubmit,
    mode,
    isAdding: mode.kind === "add",
    existingCurrencies,
    canAddCurrency,
    selectedCurrency,
    difference,
    formatLocale,
    picker,
    openPicker,
    closeHandlerFor,
    requestOpenChange,
    discardChangesDialog,
    selectExisting,
    startAdd,
  }
}
