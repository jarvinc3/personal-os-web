"use client"

import { useEffect } from "react"
import type { UseFormGetValues, UseFormSetValue } from "react-hook-form"
import { useWatch } from "react-hook-form"
import type { Control } from "react-hook-form"

import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { encodeLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import {
  firstLedgerTarget,
  isKnownLedgerTarget,
  type DestinationPickerGroup,
} from "@/src/modules/finance/shared/lib/accounts/destination-picker"
import { useCurrencyForTarget } from "@/src/modules/finance/shared/hooks/money/use-currency-for-target"
import type { TransactionFormValues } from "@/src/modules/finance/transactions/lib/transaction/transaction-form"
import { toFormValues } from "@/src/modules/finance/transactions/lib/transaction/transaction-form-values"
import type { MovementType } from "@/src/modules/finance/transactions/lib/transaction/transaction-form-values"
import type { TransactionPrefill } from "@/src/modules/finance/transactions/lib/transaction/transaction-prefill"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"

export function useTransactionFormDefaults({
  control,
  isEdit,
  transaction,
  initialType,
  defaultCurrency,
  initialPrefill,
  initialDestination,
  defaultAccountId,
  accounts,
  cards,
  groups,
  targetsLoaded,
  reset,
  getValues,
  setValue,
}: {
  control: Control<TransactionFormValues>
  isEdit: boolean
  transaction: FinanceTransaction | null
  initialType: MovementType
  defaultCurrency: string
  initialPrefill: TransactionPrefill
  initialDestination: string | null
  defaultAccountId: string | null
  accounts: FinanceAccount[]
  cards: FinanceCard[]
  groups: DestinationPickerGroup[]
  targetsLoaded: boolean
  reset: (values: TransactionFormValues) => void
  getValues: UseFormGetValues<TransactionFormValues>
  setValue: UseFormSetValue<TransactionFormValues>
}) {
  const destination = useWatch({ control, name: "destination" })

  useCurrencyForTarget(
    destination,
    accounts,
    cards,
    defaultCurrency,
    (next: string) => setValue("currency", next),
    !isEdit
  )

  useEffect(() => {
    if (isEdit && !transaction) {
      return
    }
    reset(
      toFormValues({
        transaction: isEdit ? transaction : null,
        initialType,
        defaultCurrency,
        defaultDestination: getValues("destination") || CATALOG_NONE,
        prefill: initialPrefill,
      })
    )
  }, [
    isEdit,
    transaction,
    initialType,
    defaultCurrency,
    reset,
    getValues,
    initialPrefill,
  ])

  useEffect(() => {
    if (isEdit || !targetsLoaded) {
      return
    }
    const preferred = initialDestination?.trim()
    if (preferred && isKnownLedgerTarget(preferred, accounts, cards)) {
      if (getValues("destination") !== preferred) {
        setValue("destination", preferred)
      }
      return
    }
    const current = getValues("destination")
    if (
      current &&
      current !== CATALOG_NONE &&
      isKnownLedgerTarget(current, accounts, cards)
    ) {
      return
    }
    const next = firstLedgerTarget(groups)
    const defaultTarget = defaultAccountId
      ? encodeLedgerTarget("account", defaultAccountId)
      : null
    if (defaultTarget && isKnownLedgerTarget(defaultTarget, accounts, cards)) {
      if (getValues("destination") !== defaultTarget) {
        setValue("destination", defaultTarget)
      }
      return
    }
    if (next !== CATALOG_NONE) {
      setValue("destination", next)
    }
  }, [
    groups,
    accounts,
    cards,
    initialDestination,
    defaultAccountId,
    isEdit,
    getValues,
    setValue,
    targetsLoaded,
  ])
}
