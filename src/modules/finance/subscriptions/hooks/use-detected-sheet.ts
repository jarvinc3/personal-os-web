"use client"

import { useState } from "react"

import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useCreateSubscription } from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import {
  useRecurring,
  useUpdateRecurring,
} from "@/src/modules/finance/shared/hooks/planning/use-recurring"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import type { FinanceRecurringPattern } from "@/src/modules/finance/shared/types/entities.types"
import { subscriptionPayloadFromPattern } from "@/src/modules/finance/subscriptions/lib/subscription-view"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type DetectedSheetInput = {
  open: boolean
  isEnabled: boolean
}

export function useDetectedSheet({ open, isEnabled }: DetectedSheetInput) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const recurringQuery = useRecurring(isEnabled && open, "SUGGESTED")
  const categoriesQuery = useCategories(isEnabled && open)
  const updateMutation = useUpdateRecurring()
  const createMutation = useCreateSubscription()
  const patterns = infiniteListItems(recurringQuery.data)
  const categories = categoriesQuery.data ?? []

  async function confirm(pattern: FinanceRecurringPattern) {
    setConfirmingId(pattern.id)
    try {
      await createMutation.mutateAsync(subscriptionPayloadFromPattern(pattern))
      await updateMutation.mutateAsync({
        id: pattern.id,
        body: { status: "CONFIRMED" },
      })
      appToast.success({ text1: `${pattern.merchantName} es suscripción` })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    } finally {
      setConfirmingId(null)
    }
  }

  async function dismiss(pattern: FinanceRecurringPattern) {
    try {
      await updateMutation.mutateAsync({
        id: pattern.id,
        body: { status: "DISMISSED" },
      })
      appToast.success({ text1: "Descartado" })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return {
    recurringQuery,
    patterns,
    categories,
    confirmingId,
    isDismissing: updateMutation.isPending,
    confirm,
    dismiss,
  }
}
