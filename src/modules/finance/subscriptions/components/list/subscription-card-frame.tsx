import Link from "next/link"
import type { ReactNode } from "react"

import type { SubscriptionCardVariant } from "@/src/modules/finance/subscriptions/components/list/subscription-card-body"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"

type SubscriptionCardFrameProps = {
  className: string
  targetHref: string | null
  variant: SubscriptionCardVariant
  disabled: boolean
  onPress?: () => void
  children: ReactNode
}

export function SubscriptionCardFrame({
  className,
  targetHref,
  variant,
  disabled,
  onPress,
  children,
}: SubscriptionCardFrameProps) {
  if (targetHref !== null && !disabled) {
    return (
      <Link href={targetHref} className={className}>
        {children}
        <LinkPendingOverlay />
      </Link>
    )
  }

  if (onPress) {
    return (
      <button
        type="button"
        onClick={onPress}
        disabled={disabled}
        className={className}
      >
        {children}
      </button>
    )
  }

  if (variant === "inline") {
    return <span className={className}>{children}</span>
  }

  return <div className={className}>{children}</div>
}
