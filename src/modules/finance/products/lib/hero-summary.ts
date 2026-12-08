import {
  formatCompactFinanceAmount,
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceBalanceSheetCurrencyGroup } from "@/src/modules/finance/shared/types/entities.types"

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

/**
 * One currency with just a different code than the page currency also earns its
 * card: the hero would otherwise show a figure the user cannot reconcile.
 */
export function showsCurrencyCards(
  currencyTotals: readonly FinanceBalanceSheetCurrencyGroup[],
  displayCurrency: string
): boolean {
  if (currencyTotals.length > 1) {
    return true
  }
  const [only] = currencyTotals
  if (!only) {
    return false
  }
  return (
    only.currency.trim().toUpperCase() !== displayCurrency.trim().toUpperCase()
  )
}
