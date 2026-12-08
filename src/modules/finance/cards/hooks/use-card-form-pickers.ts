"use client"

import { useState } from "react"
import type { UseFormSetValue } from "react-hook-form"

import type { CardFormPicker } from "@/src/modules/finance/cards/components/card-form-sheets"
import type { CardFormValues } from "@/src/modules/finance/cards/lib/card-form"
import { usePicker } from "@/src/shared/hooks/use-picker"

type CardFormPickersInput = {
  balances: CardFormValues["balances"]
  defaultCurrency: string
  setValue: UseFormSetValue<CardFormValues>
}

export type CardFormPickers = {
  picker: CardFormPicker
  closeHandlerFor: (picker: CardFormPicker) => (isOpen: boolean) => void
  currencyRowValue: string
  openInstitution: () => void
  openAccount: () => void
  openCurrency: (index: number) => void
  selectInstitution: (institutionId: string) => void
  selectAccount: (accountId: string) => void
  selectCurrency: (currency: string) => void
}

export function useCardFormPickers({
  balances,
  defaultCurrency,
  setValue,
}: CardFormPickersInput): CardFormPickers {
  const { picker, openPicker, closeHandlerFor } =
    usePicker<CardFormPicker>("none")
  const [currencyRowIndex, setCurrencyRowIndex] = useState<number | null>(null)

  return {
    picker,
    closeHandlerFor,
    currencyRowValue:
      currencyRowIndex === null
        ? defaultCurrency
        : (balances[currencyRowIndex]?.currency ?? defaultCurrency),
    openInstitution: () => openPicker("institution"),
    openAccount: () => openPicker("account"),
    openCurrency: (index) => {
      setCurrencyRowIndex(index)
      openPicker("currency")
    },
    selectInstitution: (institutionId) =>
      setValue("institutionId", institutionId, { shouldValidate: true }),
    selectAccount: (accountId) =>
      setValue("accountId", accountId, { shouldValidate: true }),
    selectCurrency: (currency) => {
      if (currencyRowIndex === null) {
        return
      }
      setValue(`balances.${currencyRowIndex}.currency`, currency, {
        shouldValidate: true,
      })
    },
  }
}
