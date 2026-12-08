import { TriangleAlertIcon } from "lucide-react"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import { SubscriptionProgressRing } from "@/src/modules/finance/subscriptions/components/detail/subscription-progress-ring"
import type { SubscriptionCardBodyBase } from "@/src/modules/finance/subscriptions/components/list/subscription-card-body"

type SubscriptionCardInlineProps = Pick<
  SubscriptionCardBodyBase,
  "subscription" | "state" | "progress"
>

export function SubscriptionCardInline({
  subscription,
  state,
  progress,
}: SubscriptionCardInlineProps) {
  return (
    <>
      <SubscriptionProgressRing
        percent={progress?.percent ?? 0}
        size={16}
        tone={state.inWindow ? "warning" : "primary"}
      >
        <BrandLogo
          name={subscription.name}
          logoUrl={subscription.logoUrl}
          size={16}
        />
      </SubscriptionProgressRing>
      <span className="min-w-0 truncate text-sm font-medium">
        {subscription.name}
      </span>
      {state.inWindow ? (
        <TriangleAlertIcon
          className="size-3.5 shrink-0 text-warning"
          aria-hidden
        />
      ) : null}
    </>
  )
}
