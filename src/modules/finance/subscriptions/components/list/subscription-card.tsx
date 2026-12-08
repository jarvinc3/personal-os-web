"use client"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  subscriptionCardClassName,
  type SubscriptionCardVariant,
} from "@/src/modules/finance/subscriptions/components/list/subscription-card-body"
import { SubscriptionCardCompact } from "@/src/modules/finance/subscriptions/components/list/subscription-card-compact"
import { SubscriptionCardFrame } from "@/src/modules/finance/subscriptions/components/list/subscription-card-frame"
import { SubscriptionCardFull } from "@/src/modules/finance/subscriptions/components/list/subscription-card-full"
import { SubscriptionCardInline } from "@/src/modules/finance/subscriptions/components/list/subscription-card-inline"
import type { SubscriptionCardSource } from "@/src/modules/finance/subscriptions/lib/subscription-card-source"
import {
  subscriptionCardState,
  subscriptionStatusBadge,
} from "@/src/modules/finance/subscriptions/lib/subscription-display"
import { subscriptionCycleProgress } from "@/src/modules/finance/subscriptions/lib/subscription-timing"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

type SubscriptionCardProps = {
  subscription: SubscriptionCardSource
  display: FinanceMoneyDisplay
  /** Entities that resolve the payment method into a card. */
  cards?: readonly FinanceCard[]
  accounts?: readonly FinanceAccount[]
  today: Date
  /** Warning window in days, from the global setting. */
  windowDays: number
  onPress?: () => void
  /** Destination; `null` leaves a plain surface. Defaults to the detail. */
  href?: string | null
  disabled?: boolean
  /** Ring and check mark while the card is picked in a selector. */
  selected?: boolean
  /** Variante de la card; la galería /settings/appearance/cards la pinta (#272). */
  variant?: SubscriptionCardVariant
}

/**
 * Card of one subscription: brand logo with its cycle ring, the charge date as
 * a pill, and the warning mark when the last charge did not match.
 */
export function SubscriptionCard({
  subscription,
  display,
  cards = [],
  accounts = [],
  today,
  windowDays,
  onPress,
  href,
  disabled = false,
  selected = false,
  variant = "full",
}: SubscriptionCardProps) {
  const paymentMethod = subscription.paymentMethod
  const paymentCard =
    paymentMethod?.type === "CARD"
      ? (cards.find((card) => card.id === paymentMethod.id) ?? null)
      : null
  const state = subscriptionCardState({
    subscription,
    today,
    windowDays,
    locale: display.locale,
  })
  const statusBadge = subscriptionStatusBadge(subscription, state.overdue)
  const progress = subscriptionCycleProgress(subscription, today)
  const money = { ...display, currency: subscription.currency }
  const targetHref =
    href !== undefined
      ? href
      : onPress === undefined
        ? APP_ROUTES.app.financeSubscription(subscription.id)
        : null
  const interactive = !disabled && (targetHref !== null || Boolean(onPress))
  const className = subscriptionCardClassName({
    variant,
    state,
    selected,
    disabled,
    interactive,
  })

  return (
    <SubscriptionCardFrame
      className={className}
      targetHref={targetHref}
      variant={variant}
      disabled={disabled}
      onPress={onPress}
    >
      {variant === "inline" ? (
        <SubscriptionCardInline
          subscription={subscription}
          state={state}
          progress={progress}
        />
      ) : variant === "compact" ? (
        <SubscriptionCardCompact
          subscription={subscription}
          money={money}
          statusBadge={statusBadge}
          state={state}
          progress={progress}
          selected={selected}
        />
      ) : (
        <SubscriptionCardFull
          subscription={subscription}
          money={money}
          display={display}
          accounts={accounts}
          paymentCard={paymentCard}
          statusBadge={statusBadge}
          state={state}
          progress={progress}
          selected={selected}
        />
      )}
    </SubscriptionCardFrame>
  )
}
