"use client"

import { useEffect } from "react"

import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { isCardPaymentTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import { useTransactionFormDefaults } from "@/src/modules/finance/transactions/hooks/use-transaction-form-defaults"
import { useTransactionFormFields } from "@/src/modules/finance/transactions/hooks/use-transaction-form-fields"
import { useTransactionFormQueries } from "@/src/modules/finance/transactions/hooks/use-transaction-form-queries"
import { useTransactionFormNavigation } from "@/src/modules/finance/transactions/hooks/use-transaction-form-navigation"
import { useTransactionMerchantSuggestion } from "@/src/modules/finance/transactions/hooks/use-transaction-merchant-suggestion"
import {
  EMPTY_TRANSACTION_PREFILL,
  type TransactionPrefill,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-prefill"
import type { MovementType } from "@/src/modules/finance/transactions/lib/transaction/transaction-form-values"

export function useTransactionForm({
  mode,
  initialType,
  initialDestination,
  initialPrefill,
  transaction,
  defaultCurrency,
  defaultAccountId,
  enabled,
}: {
  mode: "create" | "edit"
  initialType: MovementType
  initialDestination: string | null
  initialPrefill: TransactionPrefill | undefined
  transaction: FinanceTransaction | null
  defaultCurrency: string
  defaultAccountId: string | null
  enabled: boolean
}) {
  const prefill = initialPrefill ?? EMPTY_TRANSACTION_PREFILL
  const queries = useTransactionFormQueries({ enabled })
  const fields = useTransactionFormFields({
    mode,
    initialType,
    initialPrefill: prefill,
    transaction,
    defaultCurrency,
    enabled,
    categories: queries.categories,
    accounts: queries.accounts,
    cards: queries.cards,
  })
  const navigation = useTransactionFormNavigation({
    isEdit: fields.isEdit,
    getValues: fields.getValues,
  })
  const merchant = useTransactionMerchantSuggestion({
    control: fields.control,
    enabled,
    locked: fields.locked,
    categories: queries.categories,
  })

  useTransactionFormDefaults({
    control: fields.control,
    isEdit: fields.isEdit,
    transaction,
    initialType,
    defaultCurrency,
    initialPrefill: prefill,
    initialDestination,
    defaultAccountId,
    accounts: queries.accounts,
    cards: queries.cards,
    groups: queries.groups,
    targetsLoaded: queries.targetsLoaded,
    reset: fields.reset,
    getValues: fields.getValues,
    setValue: fields.setValue,
  })

  const { isEdit } = fields
  const { guidedStep, guidedDestinationOpenedRef } = navigation
  const { openPicker } = fields
  useEffect(() => {
    if (
      isEdit ||
      guidedStep !== "destination" ||
      guidedDestinationOpenedRef.current
    ) {
      return
    }
    guidedDestinationOpenedRef.current = true
    openPicker("destination")
  }, [isEdit, guidedStep, openPicker, guidedDestinationOpenedRef])

  return {
    queries,
    fields,
    navigation,
    merchant,
    isEdit,
    isTransferLeg:
      Boolean(transaction?.transferGroupId) || transaction?.type === "TRANSFER",
    isCardPayment: transaction ? isCardPaymentTransaction(transaction) : false,
  }
}

export type TransactionFormState = ReturnType<typeof useTransactionForm>
