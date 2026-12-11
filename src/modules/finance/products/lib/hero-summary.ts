import {
  formatCompactFinanceAmount,
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"

type NetWorthLabelInput = {
  isPending: boolean
  hasData: boolean
  complete: boolean
  totalAmount: string | null
  currency: string
  display: FinanceMoneyDisplay
}

/** Signed net worth for the hero, or the state that explains why there is none. */
export function netWorthLabel({
  isPending,
  hasData,
  complete,
  totalAmount,
  currency,
  display,
}: NetWorthLabelInput): string {
  if (isPending && !hasData) {
    return "…"
  }
  if (!complete) {
    return hasData ? "Balance incompleto" : "—"
  }
  return formatFinanceMoney(totalAmount, {
    ...display,
    currency,
    leadingSign: true,
  })
}

/** Compact form of the same figure, for the centre of the ring. */
export function compactNetWorthLabel({
  isPending,
  hasData,
  complete,
  totalAmount,
  display,
}: Omit<NetWorthLabelInput, "currency">): string {
  if (isPending && !hasData) {
    return "…"
  }
  if (!complete) {
    return "—"
  }
  return formatCompactFinanceAmount(totalAmount, display.locale)
}
