"use client"

import { isCardPaymentTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { useTransactionFormDefaults } from "@/src/modules/finance/transactions/hooks/use-transaction-form-defaults"
import { useTransactionFormFields } from "@/src/modules/finance/transactions/hooks/use-transaction-form-fields"
import { useTransactionFormNavigation } from "@/src/modules/finance/transactions/hooks/use-transaction-form-navigation"
import { useTransactionFormQueries } from "@/src/modules/finance/transactions/hooks/use-transaction-form-queries"
import { useTransactionMerchantSuggestion } from "@/src/modules/finance/transactions/hooks/use-transaction-merchant-suggestion"
import { useTransactionGuidedEffects } from "@/src/modules/finance/transactions/hooks/form/use-transaction-guided-effects"
import { useTransactionPlanning } from "@/src/modules/finance/transactions/hooks/form/use-transaction-planning"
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
  const queries = useTransactionFormQueries({
    enabled,
    planningEnabled: enabled && mode === "create",
  })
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
  const planning = useTransactionPlanning({
    isEdit: fields.isEdit,
    type: fields.type,
    destination: fields.destination ?? "",
    currency: fields.currency ?? "",
    amount: fields.formValues.amount ?? "",
    status: fields.formValues.status ?? "CONFIRMED",
    installments: queries.planningInstallments,
    goals: queries.planningGoals,
    receivables: queries.planningReceivables,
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
  useTransactionGuidedEffects({
    isEdit: fields.isEdit,
    guidedStep: navigation.guidedStep,
    picker: fields.picker,
    openPicker: fields.openPicker,
    amountFieldRef: navigation.amountFieldRef,
    categoryOpenedRef: navigation.guidedCategoryOpenedRef,
    destinationOpenedRef: navigation.guidedDestinationOpenedRef,
    amountFocusedRef: navigation.guidedAmountFocusedRef,
  })

  return {
    queries,
    fields,
    navigation,
    merchant,
    planning,
    isEdit: fields.isEdit,
    isTransferLeg:
      Boolean(transaction?.transferGroupId) || transaction?.type === "TRANSFER",
    isCardPayment: transaction ? isCardPaymentTransaction(transaction) : false,
  }
}

export type TransactionFormState = ReturnType<typeof useTransactionForm>
