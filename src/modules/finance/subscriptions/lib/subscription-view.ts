import type {
  FinanceRecurringPattern,
  FinanceSubscription,
  FinanceSubscriptionBreakdownAxis,
  FinanceSubscriptionBreakdownItem,
  FinanceSubscriptionGroupBy,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  decimalAmount,
  decimalPercent,
  sumDecimals,
} from "@/src/modules/finance/shared/lib/money/decimal"
import {
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import { brandInitials } from "@/src/modules/finance/shared/components/brand-initials"
import type { RingStackSlice } from "@/src/modules/finance/shared/lib/instruments/wallet/ring-stack"

export const SUBSCRIPTION_BREAKDOWN_LABEL: Record<
  FinanceSubscriptionBreakdownAxis,
  string
> = {
  category: "Categoría",
  instrument: "Tarjeta o cuenta",
  currency: "Moneda",
}

const UNCATEGORIZED_GROUP_LABEL = "Sin categoría"
const NO_METHOD_GROUP_LABEL = "Sin método"
const UNCATEGORIZED_GROUP_KEY = "uncategorized"
const NO_METHOD_GROUP_KEY = "no-method"

export type SubscriptionGroup = {
  key: string
  label: string
  items: FinanceSubscription[]
}

function groupKeyFor(
  subscription: FinanceSubscription,
  groupBy: FinanceSubscriptionGroupBy
): { key: string; label: string } {
  if (groupBy === "category") {
    if (!subscription.category) {
      return { key: UNCATEGORIZED_GROUP_KEY, label: UNCATEGORIZED_GROUP_LABEL }
    }
    return { key: subscription.category.id, label: subscription.category.name }
  }
  if (groupBy === "provider") {
    if (!subscription.paymentMethod) {
      return { key: NO_METHOD_GROUP_KEY, label: NO_METHOD_GROUP_LABEL }
    }
    return {
      key: subscription.paymentMethod.id,
      label: subscription.paymentMethod.name,
    }
  }
  return { key: "all", label: "Todas" }
}

/** Groups the card list per the user's `subscriptions.groupBy` setting. */
export function groupSubscriptions(
  items: FinanceSubscription[],
  groupBy: FinanceSubscriptionGroupBy
): SubscriptionGroup[] {
  const groups = new Map<string, SubscriptionGroup>()
  for (const item of items) {
    const descriptor = groupKeyFor(item, groupBy)
    const existing = groups.get(descriptor.key)
    if (existing) {
      existing.items.push(item)
      continue
    }
    groups.set(descriptor.key, {
      key: descriptor.key,
      label: descriptor.label,
      items: [item],
    })
  }
  return [...groups.values()]
}

const SUBSCRIPTION_SLICE_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

/** Maps the breakdown groups to the shared ring/legend slice shape. */
export function buildSubscriptionSlices(
  items: FinanceSubscriptionBreakdownItem[],
  display: FinanceMoneyDisplay
): RingStackSlice[] {
  const total = sumDecimals(items.map((item) => item.amount))
  return items.map((item, index) => {
    const amount = decimalAmount(item.amount)
    const percent = decimalPercent(item.amount, total)
    return {
      key: item.key,
      kind: "institution",
      name: item.label,
      monogram: brandInitials(item.label),
      logoUrl: null,
      color:
        item.color ??
        SUBSCRIPTION_SLICE_COLORS[index % SUBSCRIPTION_SLICE_COLORS.length]!,
      signedValue: amount,
      amountLabel: formatFinanceMoney(amount, display),
      assetsValue: amount,
      debtValue: 0,
      debtLabel: null,
      value: amount,
      percent,
      assetsPercent: percent,
      debtPercent: 0,
      percentLabel:
        percent > 0 && Math.round(percent) === 0
          ? "<1%"
          : `${Math.round(percent)}%`,
    }
  })
}

/** Frecuencia del patrón en días → ciclo de cobro que acepta el contrato. */
function recurringSchedule(frequency: number): {
  billingCycle: string
  billingInterval: number
} {
  if (frequency === 365) {
    return { billingCycle: "YEARLY", billingInterval: 1 }
  }
  if (frequency === 7) {
    return { billingCycle: "WEEKLY", billingInterval: 1 }
  }
  if (frequency === 14) {
    return { billingCycle: "WEEKLY", billingInterval: 2 }
  }
  return { billingCycle: "MONTHLY", billingInterval: 1 }
}

/** Create payload that turns a detected recurring charge into a subscription. */
export function subscriptionPayloadFromPattern(
  pattern: FinanceRecurringPattern
): Record<string, unknown> {
  const schedule = recurringSchedule(pattern.frequency)
  return {
    name: pattern.merchantName,
    amount: Number(pattern.avgAmount),
    currency: pattern.currency,
    anchorDate: pattern.nextExpectedDate,
    sourcePatternId: pattern.id,
    ...schedule,
  }
}
