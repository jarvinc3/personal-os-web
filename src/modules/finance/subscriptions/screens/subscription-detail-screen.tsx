"use client"

import { WalletIcon } from "lucide-react"

import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { SubscriptionCancelDialog } from "@/src/modules/finance/subscriptions/components/detail/subscription-cancel-dialog"
import { SubscriptionDetailHeader } from "@/src/modules/finance/subscriptions/components/detail/subscription-detail-header"
import { SubscriptionDetailOptions } from "@/src/modules/finance/subscriptions/components/detail/subscription-detail-options-sheet"
import { SubscriptionDetailTabs } from "@/src/modules/finance/subscriptions/components/detail/subscription-detail-tabs"
import { SubscriptionPauseDialog } from "@/src/modules/finance/subscriptions/components/detail/subscription-pause-dialog"
import { SubscriptionPaymentMethodAlert } from "@/src/modules/finance/subscriptions/components/detail/subscription-payment-method-alert"
import { SubscriptionPaymentSheet } from "@/src/modules/finance/subscriptions/components/detail/subscription-payment-sheet"
import { useSubscriptionStatusDialogs } from "@/src/modules/finance/subscriptions/components/detail/use-subscription-status-dialogs"
import { SubscriptionSheet } from "@/src/modules/finance/subscriptions/components/sheets/subscription-sheet"
import { useSubscriptionDetailScreen } from "@/src/modules/finance/subscriptions/hooks/use-subscription-detail"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { ErrorState } from "@/src/shared/components/feedback/error-state"

type SubscriptionDetailScreenProps = {
  subscriptionId: string
}

export function SubscriptionDetailScreen({
  subscriptionId,
}: SubscriptionDetailScreenProps) {
  return (
    <FinanceGate>
      <SubscriptionDetailBody subscriptionId={subscriptionId} />
    </FinanceGate>
  )
}

function SubscriptionDetailBody({
  subscriptionId,
}: SubscriptionDetailScreenProps) {
  const screen = useSubscriptionDetailScreen({ subscriptionId })
  const status = useSubscriptionStatusDialogs({ subscriptionId })
  const { subscription, subscriptionQuery, display } = screen

  if (subscriptionQuery.isPending && !subscription) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (!subscription) {
    return (
      <MissingRecord
        icon={WalletIcon}
        title="No encontramos esta suscripción"
        description="Puede que se haya cancelado o borrado."
        backHref={APP_ROUTES.app.financeSubscriptions}
        backLabel="Volver a Suscripciones"
      />
    )
  }

  const money = { ...display, currency: subscription.currency }
  const statusBusy = status.isPausing || status.isResuming
  const closeOptionsThen = (next: () => void) => {
    screen.optionsSheet.setOpen(false)
    next()
  }
  const optionActions = {
    onEdit: () => screen.editSheet.setOpen(true, subscription.id),
    onPause: () => closeOptionsThen(() => status.setPauseOpen(true)),
    onResume: () => closeOptionsThen(status.resume),
    onRegisterPayment: () => screen.paymentSheet.setOpen(true),
    onCancel: () => closeOptionsThen(() => status.setCancelOpen(true)),
  }

  return (
    <>
      {subscriptionQuery.error ? (
        <div className="mb-3">
          <ErrorState
            message={financeErrorMessage(subscriptionQuery.error)}
            onRetry={() => void subscriptionQuery.refetch()}
            isRetrying={subscriptionQuery.isFetching}
          />
        </div>
      ) : null}

      <div className="flex flex-col gap-4">
        <SubscriptionDetailHeader
          subscription={subscription}
          display={display}
          today={screen.today}
          windowDays={screen.windowDays}
        />

        {subscription.paymentMethod ? null : (
          <SubscriptionPaymentMethodAlert
            onAssign={() => screen.editSheet.setOpen(true, subscription.id)}
          />
        )}

        <SubscriptionDetailTabs
          subscription={subscription}
          display={display}
          money={money}
          isEnabled={screen.isEnabled}
          today={screen.today}
          tab={screen.tab}
          onSelectTab={screen.selectDetailTab}
        />
      </div>

      <SubscriptionDetailOptions
        open={screen.optionsSheet.open}
        onOpenChange={screen.optionsSheet.setOpen}
        name={subscription.name}
        status={subscription.status}
        busy={statusBusy}
        actions={optionActions}
      />

      <SubscriptionSheet
        open={screen.editSheet.open}
        onOpenChange={screen.editSheet.setOpen}
        subscription={subscription}
        display={display}
      />

      <SubscriptionPaymentSheet
        open={screen.paymentSheet.open}
        onOpenChange={screen.paymentSheet.setOpen}
        subscription={subscription}
      />

      <SubscriptionPauseDialog
        subscription={subscription}
        open={status.pauseOpen}
        onOpenChange={status.setPauseOpen}
        isPending={status.isPausing}
        onConfirm={status.confirmPause}
      />

      <SubscriptionCancelDialog
        subscription={subscription}
        open={status.cancelOpen}
        onOpenChange={status.setCancelOpen}
        isPending={status.isCancelling}
        onConfirm={status.confirmCancel}
      />
    </>
  )
}
