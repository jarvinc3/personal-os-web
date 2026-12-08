import { TriangleAlertIcon } from "lucide-react"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { SubscriptionProgressRing } from "@/src/modules/finance/subscriptions/components/detail/subscription-progress-ring"
import type {
  SubscriptionCardBodyBase,
  SubscriptionCardStatusBadge,
} from "@/src/modules/finance/subscriptions/components/list/subscription-card-body"
import { SubscriptionCardSelectedMark } from "@/src/modules/finance/subscriptions/components/list/subscription-card-selected-mark"
import { isMonthlyCharge } from "@/src/modules/finance/subscriptions/lib/subscription-display"
import { Badge } from "@/src/shared/components/ui/badge"

type SubscriptionCardCompactProps = SubscriptionCardBodyBase & {
  money: FinanceMoneyDisplay
  statusBadge: SubscriptionCardStatusBadge
}

export function SubscriptionCardCompact({
  subscription,
  money,
  state,
  statusBadge,
  progress,
  selected,
}: SubscriptionCardCompactProps) {
  return (
    <>
      <SubscriptionProgressRing
        percent={progress?.percent ?? 0}
        size={24}
        tone={state.inWindow ? "warning" : "primary"}
      >
        <BrandLogo
          name={subscription.name}
          logoUrl={subscription.logoUrl}
          size={24}
        />
      </SubscriptionProgressRing>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate text-sm font-semibold">
            {subscription.name}
          </span>
          <span className="flex shrink-0 items-baseline gap-0.5 text-sm font-bold tabular-nums">
            {state.onTrial ? (
              "Gratis"
            ) : (
              <>
                {formatFinanceMoney(subscription.amount, money)}
                {isMonthlyCharge(subscription) ? (
                  <span className="text-[10px] font-medium text-muted-foreground">
                    /mes
                  </span>
                ) : null}
              </>
            )}
          </span>
        </span>
        <span className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span className="flex min-w-0 items-center gap-1">
            {state.warnLastCharge ? (
              <TriangleAlertIcon
                className="size-3.5 shrink-0 text-warning"
                aria-hidden
              />
            ) : null}
            <span className="truncate">{state.label}</span>
          </span>
          {state.overdue || subscription.status !== "ACTIVE" ? (
            <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
          ) : null}
        </span>
      </span>
      {selected ? <SubscriptionCardSelectedMark /> : null}
    </>
  )
}
