import { TriangleAlertIcon } from "lucide-react"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { CategoryCard } from "@/src/modules/finance/shared/components/category-card"
import { Money } from "@/src/modules/finance/shared/components/money"
import { CardProductRow } from "@/src/modules/finance/shared/components/product-rows/card-product-row"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
} from "@/src/modules/finance/shared/types/entities.types"
import { SubscriptionProgressRing } from "@/src/modules/finance/subscriptions/components/detail/subscription-progress-ring"
import type {
  SubscriptionCardBodyBase,
  SubscriptionCardStatusBadge,
} from "@/src/modules/finance/subscriptions/components/list/subscription-card-body"
import { SubscriptionCardSelectedMark } from "@/src/modules/finance/subscriptions/components/list/subscription-card-selected-mark"
import {
  billingCycleLabel,
  isMonthlyCharge,
  paymentMethodLabel,
} from "@/src/modules/finance/subscriptions/lib/subscription-display"
import { Badge } from "@/src/shared/components/ui/badge"

type SubscriptionCardFullProps = SubscriptionCardBodyBase & {
  money: FinanceMoneyDisplay
  display: FinanceMoneyDisplay
  accounts: readonly FinanceAccount[]
  paymentCard: FinanceCard | null
  statusBadge: SubscriptionCardStatusBadge
}

export function SubscriptionCardFull({
  subscription,
  money,
  display,
  accounts,
  paymentCard,
  state,
  statusBadge,
  progress,
  selected,
}: SubscriptionCardFullProps) {
  return (
    <>
      <div className="flex items-start gap-3">
        <SubscriptionProgressRing
          percent={progress?.percent ?? 0}
          size={40}
          tone={state.inWindow ? "warning" : "primary"}
        >
          <BrandLogo
            name={subscription.name}
            logoUrl={subscription.logoUrl}
            size={38}
          />
        </SubscriptionProgressRing>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{subscription.name}</p>
          {subscription.category ? (
            <CategoryCard
              name={subscription.category.name}
              icon={subscription.category.icon}
              color={subscription.category.color}
              isSystem={false}
              variant="chip"
            />
          ) : subscription.billingCycle !== null ? (
            <p className="truncate text-xs text-muted-foreground">
              {billingCycleLabel(
                subscription.billingCycle,
                subscription.billingInterval
              )}
            </p>
          ) : null}
        </div>
        <Badge variant={state.inWindow ? "warning" : "secondary"}>
          {state.label}
        </Badge>
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
          Monto
        </p>
        <p className="flex items-baseline gap-1 text-xl font-bold tabular-nums">
          {state.onTrial ? (
            <span>Gratis</span>
          ) : (
            <>
              <Money value={subscription.amount} display={money} />
              {isMonthlyCharge(subscription) ? (
                <span className="text-xs font-medium text-muted-foreground">
                  /mes
                </span>
              ) : subscription.billingCycle !== null &&
                subscription.monthlyEquivalent !== null ? (
                <span className="text-xs font-medium text-muted-foreground">
                  ≈{" "}
                  <Money
                    value={subscription.monthlyEquivalent}
                    display={money}
                  />
                  /mes
                </span>
              ) : null}
            </>
          )}
        </p>
        {state.warnLastCharge && subscription.lastPaymentAmount ? (
          <Badge variant="warning" className="mt-1">
            <TriangleAlertIcon aria-hidden />
            Último{" "}
            <Money value={subscription.lastPaymentAmount} display={money} />
          </Badge>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3">
        {paymentCard ? (
          <div className="min-w-0 flex-1">
            <CardProductRow
              card={paymentCard}
              accounts={accounts}
              display={display}
              variant="compact"
            />
          </div>
        ) : (
          <span className="truncate text-xs text-muted-foreground">
            {paymentMethodLabel(subscription) ?? "Sin método de pago"}
          </span>
        )}
        {state.overdue || subscription.status !== "ACTIVE" ? (
          <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
        ) : null}
        {selected ? <SubscriptionCardSelectedMark /> : null}
      </div>
    </>
  )
}
