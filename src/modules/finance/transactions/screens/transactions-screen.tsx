"use client"

import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { ImportsReviewBanner } from "@/src/modules/finance/imports-review"
import { FinanceTransactionsList } from "@/src/modules/finance/transactions/components/transactions-list/transactions-list"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"

export function TransactionsScreen() {
  return (
    <FinanceGate>
      <TransactionsScreenBody />
    </FinanceGate>
  )
}

function TransactionsScreenBody() {
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const display = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  return (
    <div className="flex flex-col gap-3">
      <ImportsReviewBanner isEnabled={isEnabled} />
      <FinanceTransactionsList enabled={isEnabled} display={display} />
    </div>
  )
}
