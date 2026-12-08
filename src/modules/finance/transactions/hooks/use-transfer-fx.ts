"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { Control, UseFormSetValue } from "react-hook-form"
import { useWatch } from "react-hook-form"

import { useCurrencyForTarget } from "@/src/modules/finance/shared/hooks/money/use-currency-for-target"
import { useExchangeRates } from "@/src/modules/finance/shared/hooks/money/use-exchange-rates"
import { splitLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  crossExchangeRate,
  formatTransferRateInput,
  receivedFromRate,
} from "@/src/modules/finance/transactions/lib/transfer/transfer-fx"
import type { TransferFormValues } from "@/src/modules/finance/transactions/lib/transfer/transfer-form"

type TransferFxInput = {
  control: Control<TransferFormValues>
  setValue: UseFormSetValue<TransferFormValues>
  accounts: FinanceAccount[]
  cards: FinanceCard[]
  defaultCurrency: string
  display: FinanceMoneyDisplay
  isEdit: boolean
  transfer: FinanceTransaction | null
}

export function useTransferFx({
  control,
  setValue,
  accounts,
  cards,
  defaultCurrency,
  display,
  isEdit,
  transfer,
}: TransferFxInput) {
  const formValues = useWatch({ control })
  const fromTarget = useWatch({ control, name: "fromTarget" })
  const toTarget = useWatch({ control, name: "toTarget" })
  const currency = useWatch({ control, name: "currency" })
  const toAccountId = splitLedgerTarget(toTarget).accountId
  const toCardId = splitLedgerTarget(toTarget).cardId
  const destinationCurrency =
    accounts.find((account) => account.id === toAccountId)?.currency ??
    cards.find((card) => card.id === toCardId)?.balances[0]?.currency ??
    null
  const sourceCurrency = (currency || defaultCurrency).toUpperCase()
  const crossCurrency = Boolean(
    destinationCurrency && destinationCurrency.toUpperCase() !== sourceCurrency
  )
  const rateQuotes =
    crossCurrency && destinationCurrency
      ? [sourceCurrency, destinationCurrency]
      : []
  const ratesQuery = useExchangeRates(display.currency, rateQuotes)
  const sourceRate = ratesQuery.data?.rates.find(
    (quote) => quote.currency === sourceCurrency
  )?.rate
  const destinationRate = destinationCurrency
    ? ratesQuery.data?.rates.find(
        (quote) => quote.currency === destinationCurrency.toUpperCase()
      )?.rate
    : null
  const marketRate = crossCurrency
    ? crossExchangeRate({ sourceRate, destinationRate })
    : null
  const previewRate = parseFinanceMoney(formValues.exchangeRate) ?? marketRate
  const receivedPreview =
    parseFinanceMoney(formValues.receivedAmount) ??
    receivedFromRate(formValues.amount, previewRate)
  const [isRateTouched, setIsRateTouched] = useState(
    Boolean(isEdit && transfer && !transfer.transferEstimated)
  )
  const prefilledPair = useRef("")

  const applyTargetCurrency = useCallback(
    (next: string) => {
      setValue("currency", next)
    },
    [setValue]
  )
  useCurrencyForTarget(
    fromTarget,
    accounts,
    cards,
    defaultCurrency,
    applyTargetCurrency,
    !isEdit
  )

  useEffect(() => {
    if (isEdit || !crossCurrency || marketRate === null) {
      return
    }
    const pairKey = `${sourceCurrency}:${destinationCurrency}`
    if (prefilledPair.current === pairKey) {
      return
    }
    prefilledPair.current = pairKey
    setValue("exchangeRate", formatTransferRateInput(marketRate), {
      shouldValidate: true,
    })
  }, [
    crossCurrency,
    destinationCurrency,
    isEdit,
    marketRate,
    setValue,
    sourceCurrency,
  ])

  return {
    formValues,
    fromTarget,
    toTarget,
    currency,
    destinationCurrency,
    crossCurrency,
    sourceCurrency,
    marketRate,
    previewRate,
    receivedPreview,
    isRateTouched,
    markRateTouched: () => setIsRateTouched(true),
  }
}
