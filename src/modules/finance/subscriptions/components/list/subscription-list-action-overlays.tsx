"use client"

import { SubscriptionCancelDialog } from "@/src/modules/finance/subscriptions/components/detail/subscription-cancel-dialog"
import { SubscriptionPauseDialog } from "@/src/modules/finance/subscriptions/components/detail/subscription-pause-dialog"
import { SubscriptionPaymentSheet } from "@/src/modules/finance/subscriptions/components/detail/subscription-payment-sheet"
import type { SubscriptionListActions } from "@/src/modules/finance/subscriptions/hooks/use-subscription-list-actions"
import type { FinanceSubscription } from "@/src/modules/finance/shared/types/entities.types"

type SubscriptionListActionOverlaysProps = {
  actions: SubscriptionListActions
  payment: {
    open: boolean
    onOpenChange: (open: boolean) => void
    subscription: FinanceSubscription | null
  }
}

/** Confirmaciones de pausar y cancelar, y la hoja de pago de la lista. */
export function SubscriptionListActionOverlays({
  actions,
  payment,
}: SubscriptionListActionOverlaysProps) {
  const pauseTarget =
    actions.dialog?.kind === "pause" ? actions.dialog.target : null
  const cancelTarget =
    actions.dialog?.kind === "cancel" ? actions.dialog.target : null

  return (
    <>
      {payment.subscription ? (
        <SubscriptionPaymentSheet
          open={payment.open}
          onOpenChange={payment.onOpenChange}
          subscription={payment.subscription}
        />
      ) : null}

      <SubscriptionPauseDialog
        subscription={{ name: pauseTarget?.name ?? "" }}
        open={pauseTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            actions.dismissDialog()
          }
        }}
        isPending={actions.pending.pausing}
        onConfirm={actions.confirmDialog}
      />

      <SubscriptionCancelDialog
        subscription={{ name: cancelTarget?.name ?? "" }}
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            actions.dismissDialog()
          }
        }}
        isPending={actions.pending.cancelling}
        onConfirm={actions.confirmDialog}
      />
    </>
  )
}
