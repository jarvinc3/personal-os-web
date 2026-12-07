"use client"

import { useMemo } from "react"
import type { UseFormHandleSubmit } from "react-hook-form"

import {
  useCreateSubscription,
  useUpdateSubscription,
} from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceSubscription } from "@/src/modules/finance/shared/types/entities.types"
import {
  hasPaymentMethodTarget,
  subscriptionPayload,
  type SubscriptionFormValues,
} from "@/src/modules/finance/subscriptions/lib/subscription-form"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"

export function useSubscriptionSheetSubmit({
  subscription,
  onOpenChange,
  handleSubmit,
}: {
  subscription: FinanceSubscription | null
  onOpenChange: (open: boolean) => void
  handleSubmit: UseFormHandleSubmit<SubscriptionFormValues>
}) {
  const createMutation = useCreateSubscription()
  const updateMutation = useUpdateSubscription()
  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const onSubmit = submitForm(async (values) => {
    try {
      if (subscription) {
        await updateMutation.mutateAsync({
          id: subscription.id,
          body: subscriptionPayload(values),
        })
      } else {
        await createMutation.mutateAsync(subscriptionPayload(values))
      }
      if (hasPaymentMethodTarget(values)) {
        appToast.success({
          text1: subscription
            ? "Suscripción actualizada"
            : "Suscripción creada",
        })
      } else {
        appToast.warning({
          text1: subscription
            ? "Guardada sin método de pago"
            : "Creada sin método de pago",
          text2: "Registrar un pago no moverá ningún saldo.",
        })
      }
      onOpenChange(false)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  return {
    onSubmit,
    isPending: createMutation.isPending || updateMutation.isPending,
  }
}
