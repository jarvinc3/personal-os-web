"use client"

import { useCallback, useState } from "react"
import type { UseFormGetValues, UseFormSetValue } from "react-hook-form"

import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import type {
  FinanceMerchant,
  FinanceMerchantKind,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import type { TransactionFormValues } from "@/src/modules/finance/transactions/lib/transaction/transaction-form"
import { useTransactionMerchantLookup } from "@/src/modules/finance/transactions/hooks/form/use-transaction-merchant-lookup"

export function useTransactionMerchantSelection({
  enabled,
  isEdit,
  transaction,
  merchantName,
  kind,
  getValues,
  setValue,
}: {
  enabled: boolean
  isEdit: boolean
  transaction: FinanceTransaction | null
  merchantName: string
  kind: FinanceMerchantKind
  getValues: UseFormGetValues<TransactionFormValues>
  setValue: UseFormSetValue<TransactionFormValues>
}) {
  const [pickedMerchant, setPickedMerchant] = useState<FinanceMerchant | null>(
    null
  )
  const lookedUpMerchant = useTransactionMerchantLookup({
    enabled,
    isEdit,
    transaction,
    merchantName,
    kind,
    skip: pickedMerchant !== null,
  })

  const applyMerchantSelection = useCallback(
    (merchant: FinanceMerchant) => {
      setPickedMerchant(merchant)
      setValue("merchant", merchant.name, {
        shouldDirty: true,
        shouldValidate: true,
      })
      if (merchant.categoryId && getValues("categoryId") === CATALOG_NONE) {
        setValue("categoryId", merchant.categoryId, { shouldDirty: true })
      }
    },
    [getValues, setValue]
  )

  const clearMerchantSelection = useCallback(() => {
    setPickedMerchant(null)
    if (getValues("merchant").trim()) {
      setValue("merchant", "", { shouldDirty: true })
    }
  }, [getValues, setValue])

  return {
    selectedMerchant: pickedMerchant ?? lookedUpMerchant,
    applyMerchantSelection,
    clearMerchantSelection,
  }
}
