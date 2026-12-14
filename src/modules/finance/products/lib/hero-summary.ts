import {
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
    return "—"
  }
  return formatFinanceMoney(totalAmount, {
    ...display,
    currency,
    leadingSign: true,
  })
}
