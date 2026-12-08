"use client"

import { useState } from "react"

import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import {
  useCancelSubscription,
  usePauseSubscription,
  useResumeSubscription,
} from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type SubscriptionStatusDialogsInput = {
  subscriptionId: string
}

export function useSubscriptionStatusDialogs({
  subscriptionId,
}: SubscriptionStatusDialogsInput) {
  const [pauseOpen, setPauseOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const pauseMutation = usePauseSubscription()
  const resumeMutation = useResumeSubscription()
  const cancelMutation = useCancelSubscription()

  async function runStatusAction(
    action: () => Promise<unknown>,
    successText: string
  ) {
    try {
      await action()
      appToast.success({ text1: successText })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  function resume() {
    void runStatusAction(
      () => resumeMutation.mutateAsync(subscriptionId),
      "Suscripción reanudada"
    )
  }

  function confirmPause() {
    void runStatusAction(
      () => pauseMutation.mutateAsync(subscriptionId),
      "Suscripción pausada"
    )
    setPauseOpen(false)
  }

  function confirmCancel() {
    void runStatusAction(
      () => cancelMutation.mutateAsync(subscriptionId),
      "Suscripción cancelada"
    )
    setCancelOpen(false)
  }

  return {
    pauseOpen,
    setPauseOpen,
    cancelOpen,
    setCancelOpen,
    isPausing: pauseMutation.isPending,
    isResuming: resumeMutation.isPending,
    isCancelling: cancelMutation.isPending,
    resume,
    confirmPause,
    confirmCancel,
  }
}
