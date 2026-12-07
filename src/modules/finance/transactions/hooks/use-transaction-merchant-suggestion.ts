"use client"

import { useEffect, useMemo, useState } from "react"
import { useWatch } from "react-hook-form"
import type { Control } from "react-hook-form"

import { useMerchantSuggest } from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import type { TransactionFormValues } from "@/src/modules/finance/transactions/lib/transaction/transaction-form"

export function useTransactionMerchantSuggestion({
  control,
  enabled,
  locked,
  categories,
}: {
  control: Control<TransactionFormValues>
  enabled: boolean
  locked: boolean
  categories: FinanceCategory[]
}) {
  const merchantName = useWatch({ control, name: "merchant" })
  const [debouncedMerchant, setDebouncedMerchant] = useState("")

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedMerchant(merchantName),
      300
    )
    return () => window.clearTimeout(timer)
  }, [merchantName])

  const merchantSuggestQuery = useMerchantSuggest(
    enabled && !locked && Boolean(debouncedMerchant.trim()),
    debouncedMerchant
  )
  const merchantSuggestion = merchantSuggestQuery.data ?? null
  const suggestionCategoryName = useMemo(() => {
    if (!merchantSuggestion?.categoryId) {
      return null
    }
    return (
      categories.find((item) => item.id === merchantSuggestion.categoryId)
        ?.name ?? null
    )
  }, [categories, merchantSuggestion])

  return {
    merchantSuggestion,
    merchantSuggestionCategoryName: suggestionCategoryName,
  }
}
