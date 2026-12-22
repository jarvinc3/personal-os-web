"use client"

import { useId } from "react"
import {
  useForm,
  useWatch,
  type UseFormGetValues,
  type UseFormSetValue,
} from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { useFinanceAmountEntry } from "@/src/modules/finance/shared/hooks/money/use-finance-amount-entry"
import { categoryTypeForTransaction } from "@/src/modules/finance/shared/lib/catalog/category-tree"
import { splitLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/form/ledger-target"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { useTransactionMerchantSelection } from "@/src/modules/finance/transactions/hooks/form/use-transaction-merchant-selection"
import { useUserTimeZone } from "@/src/modules/settings/hooks/use-user-time-zone"
import type { TransactionFormPicker } from "@/src/modules/finance/transactions/components/transaction-form/transaction-form-sheets"
import {
  isTransactionMetadataOnly,
  isTransactionReadOnly,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-edit"
import type { TransactionPrefill } from "@/src/modules/finance/transactions/lib/transaction/transaction-prefill"
import {
  merchantKindForTransactionType,
  toFormValues,
  type MovementType,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-form-values"
import {
  transactionSchema,
  type TransactionFormValues,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-form"
import { usePicker } from "@/src/shared/hooks/use-picker"

function clearIncompatibleTypeFields({
  categories,
  isEdit,
  next,
  getValues,
  setValue,
  openPicker,
}: {
  categories: FinanceCategory[]
  isEdit: boolean
  next: MovementType
  getValues: UseFormGetValues<TransactionFormValues>
  setValue: UseFormSetValue<TransactionFormValues>
  openPicker: (picker: TransactionFormPicker) => void
}): void {
  const expected = categoryTypeForTransaction(next)
  const current = categories.find((item) => item.id === getValues("categoryId"))
  if (current && current.type !== expected) {
    setValue("categoryId", CATALOG_NONE)
    openPicker("category")
  }
  if (isEdit) {
    return
  }
  if (next === "CREDIT" && splitLedgerTarget(getValues("destination")).cardId) {
    setValue("destination", CATALOG_NONE, { shouldValidate: true })
  }
}

export function useTransactionFormFields({
  mode,
  initialType,
  initialPrefill,
  transaction,
  defaultCurrency,
  enabled,
  categories,
  accounts,
  cards,
}: {
  mode: "create" | "edit"
  initialType: MovementType
  initialPrefill: TransactionPrefill
  transaction: FinanceTransaction | null
  defaultCurrency: string
  enabled: boolean
  categories: FinanceCategory[]
  accounts: FinanceAccount[]
  cards: FinanceCard[]
}) {
  const isEdit = mode === "edit"
  const metadataOnly =
    isEdit && transaction !== null && isTransactionMetadataOnly(transaction)
  const readOnly =
    isEdit && transaction !== null && isTransactionReadOnly(transaction)
  const locked = metadataOnly || readOnly
  const timeZone = useUserTimeZone()
  const statusSwitchId = useId()
  const { amountEntry, setAmountEntry } = useFinanceAmountEntry()
  const { picker, openPicker, closeHandlerFor } =
    usePicker<TransactionFormPicker>("none")

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<TransactionFormValues>({
    mode: "onTouched",
    resolver: zodResolver(transactionSchema),
    defaultValues: toFormValues({
      transaction,
      initialType,
      defaultCurrency,
      defaultDestination: CATALOG_NONE,
      prefill: initialPrefill,
    }),
  })

  const formValues = useWatch({ control })
  const destination = useWatch({ control, name: "destination" })
  const type = useWatch({ control, name: "type" })
  const categoryId = useWatch({ control, name: "categoryId" })
  const currency = useWatch({ control, name: "currency" })
  const selectedCategory =
    categories.find((item) => item.id === categoryId) ?? null
  const merchantSelection = useTransactionMerchantSelection({
    enabled,
    isEdit,
    transaction,
    merchantName: formValues.merchant ?? "",
    kind: merchantKindForTransactionType(type),
    getValues,
    setValue,
  })

  function clearIncompatibleCategory(next: MovementType) {
    clearIncompatibleTypeFields({
      categories,
      isEdit,
      next,
      getValues,
      setValue,
      openPicker,
    })
    merchantSelection.clearMerchantSelection()
  }

  return {
    isEdit,
    metadataOnly,
    readOnly,
    locked,
    control,
    errors,
    handleSubmit,
    reset,
    setValue,
    trigger,
    getValues,
    formValues,
    formIsValid: transactionSchema.safeParse(formValues).success,
    destination,
    type,
    currency,
    selectedCategory,
    selectedMerchant: merchantSelection.selectedMerchant,
    merchantFallbackName: transaction?.merchantName ?? null,
    merchantFallbackLogoUrl: transaction?.merchantLogoUrl ?? null,
    timeZone,
    statusSwitchId,
    amountEntry,
    setAmountEntry,
    picker,
    openPicker,
    closeHandlerFor,
    applyMerchantSelection: merchantSelection.applyMerchantSelection,
    clearIncompatibleCategory,
    enabled,
    accounts,
    cards,
  }
}
