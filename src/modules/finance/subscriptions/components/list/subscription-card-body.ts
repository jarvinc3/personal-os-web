import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { SubscriptionCardSource } from "@/src/modules/finance/subscriptions/lib/subscription-card-source"
import type {
  SubscriptionCardState,
  subscriptionStatusBadge,
} from "@/src/modules/finance/subscriptions/lib/subscription-display"
import type { SubscriptionCycleProgress } from "@/src/modules/finance/subscriptions/lib/subscription-timing"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

export type SubscriptionCardVariant = "full" | "compact" | "inline"

export type SubscriptionCardBodyBase = {
  subscription: SubscriptionCardSource
  state: SubscriptionCardState
  progress: SubscriptionCycleProgress | null
  selected: boolean
}

export type SubscriptionCardClassInput = {
  variant: SubscriptionCardVariant
  state: SubscriptionCardState
  selected: boolean
  disabled: boolean
  interactive: boolean
}

export function subscriptionCardClassName({
  variant,
  state,
  selected,
  disabled,
  interactive,
}: SubscriptionCardClassInput): string {
  return cn(
    "relative flex text-left transition-colors",
    variant === "full" && "flex-col gap-3 rounded-2xl bg-card p-4",
    variant === "compact" && "items-center gap-2.5 rounded-xl bg-card p-2.5",
    variant === "inline" &&
      "inline-flex max-w-full min-w-0 items-center gap-1.5 align-middle",
    variant !== "inline" &&
      (state.inWindow ? "border-2 border-warning" : "border border-border"),
    selected &&
      variant !== "inline" &&
      "ring-2 ring-primary ring-offset-2 ring-offset-background",
    disabled && "pointer-events-none opacity-50",
    interactive &&
      cn(
        PRESSABLE_CLASS,
        variant !== "inline" && "hover:bg-muted/40",
        variant === "inline" && "ml-1.5"
      )
  )
}

export type SubscriptionCardStatusBadge = ReturnType<
  typeof subscriptionStatusBadge
>
