"use client"

import { useState } from "react"

import {
  useCancelSubscription,
  usePauseSubscription,
  useResumeSubscription,
} from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { SubscriptionCardSource } from "@/src/modules/finance/subscriptions/lib/subscription-card-source"
import { buildSubscriptionDetailOptions } from "@/src/modules/finance/subscriptions/components/detail/subscription-detail-options"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { showUndoToast } from "@/src/shared/lib/feedback/undo-toast"

type SubscriptionListActionCallback = (source: SubscriptionCardSource) => void

type SubscriptionListActionsInput = {
  onEdit: SubscriptionListActionCallback
  onRegisterPayment: SubscriptionListActionCallback
}

export type SubscriptionListDialog = {
  kind: "pause" | "cancel"
  target: SubscriptionCardSource
}

export type SubscriptionListActions = {
  optionsFor: (source: SubscriptionCardSource) => RecordOption[]
  dialog: SubscriptionListDialog | null
  pending: {
    pausing: boolean
    resuming: boolean
    cancelling: boolean
  }
  dismissDialog: () => void
  confirmDialog: () => void
}

export function useSubscriptionListActions({
  onEdit,
  onRegisterPayment,
}: SubscriptionListActionsInput): SubscriptionListActions {
  const [dialog, setDialog] = useState<SubscriptionListDialog | null>(null)
  const pauseMutation = usePauseSubscription()
  const resumeMutation = useResumeSubscription()
  const cancelMutation = useCancelSubscription()

  async function runStatusAction(
    action: () => Promise<unknown>,
    successText: string,
    undo?: { run: () => Promise<unknown>; text: string }
  ) {
    try {
      await action()
      if (!undo) {
        appToast.success({ text1: successText })
        return
      }
      showUndoToast(successText, () => {
        void undo
          .run()
          .then(() => appToast.success({ text1: undo.text }))
          .catch((error: unknown) =>
            appToast.error({ text1: financeErrorMessage(error) })
          )
      })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  function optionsFor(source: SubscriptionCardSource): RecordOption[] {
    return buildSubscriptionDetailOptions({
      status: source.status,
      busy:
        pauseMutation.isPending ||
        resumeMutation.isPending ||
        cancelMutation.isPending,
      actions: {
        onEdit: () => onEdit(source),
        onPause: () => setDialog({ kind: "pause", target: source }),
        onResume: () =>
          void runStatusAction(
            () => resumeMutation.mutateAsync(source.id),
            "Suscripción reanudada",
            {
              run: () => pauseMutation.mutateAsync(source.id),
              text: "Suscripción pausada",
            }
          ),
        onRegisterPayment: () => onRegisterPayment(source),
        onCancel: () => setDialog({ kind: "cancel", target: source }),
      },
    })
  }

  function confirmDialog() {
    if (!dialog) {
      return
    }
    const { kind, target } = dialog
    setDialog(null)
    if (kind === "pause") {
      void runStatusAction(
        () => pauseMutation.mutateAsync(target.id),
        "Suscripción pausada",
        {
          run: () => resumeMutation.mutateAsync(target.id),
          text: "Suscripción reanudada",
        }
      )
      return
    }
    void runStatusAction(
      () => cancelMutation.mutateAsync(target.id),
      "Suscripción cancelada",
      {
        run: () => resumeMutation.mutateAsync(target.id),
        text: "Suscripción reactivada",
      }
    )
  }

  function dismissDialog() {
    if (pauseMutation.isPending || cancelMutation.isPending) {
      return
    }
    setDialog(null)
  }

  return {
    optionsFor,
    dialog,
    pending: {
      pausing: pauseMutation.isPending,
      resuming: resumeMutation.isPending,
      cancelling: cancelMutation.isPending,
    },
    dismissDialog,
    confirmDialog,
  }
}
