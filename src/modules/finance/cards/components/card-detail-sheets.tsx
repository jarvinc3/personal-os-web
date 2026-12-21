"use client"

import { CardPaymentSheet } from "@/src/modules/finance/cards/components/card-payment-sheet"
import type { CardDetailSheetParams } from "@/src/modules/finance/cards/hooks/use-card-detail-sheets"
import { CardBalanceSheet } from "@/src/modules/finance/catalog"
import {
  ReconciliationSheet,
  reconciliationTargetForCurrency,
  type ReconciliationBalance,
} from "@/src/modules/finance/reconciliation"
import { InstrumentHistorySheet } from "@/src/modules/finance/shared/components/instrument-history-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCard,
  FinanceCardStatement,
} from "@/src/modules/finance/shared/types/entities.types"

type CardDetailSheetsProps = {
  card: FinanceCard
  money: FinanceMoneyDisplay
  baseCurrency: string
  currencies: readonly string[]
  balances?: readonly ReconciliationBalance[]
  firstStatement: FinanceCardStatement | undefined
  sheets: CardDetailSheetParams
}

export function CardDetailSheets({
  card,
  money,
  baseCurrency,
  currencies,
  balances,
  firstStatement,
  sheets,
}: CardDetailSheetsProps) {
  const balanceOptions = balances ?? card.balances
  const primaryBalance = balanceOptions[0]
  const reconciliationTarget = reconciliationTargetForCurrency({
    target: {
      kind: "card",
      id: card.id,
      currency: money.currency,
      name: card.name,
      balance: primaryBalance?.balance ?? "0",
    },
    balances: balanceOptions,
    currency: sheets.reconciliationCurrency,
  })

  return (
    <>
      <CardBalanceSheet
        open={sheets.balance.open}
        onOpenChange={sheets.balance.setOpen}
        card={card}
        defaultCurrency={baseCurrency}
        display={money}
      />
      <CardPaymentSheet
        open={sheets.payment.open}
        onOpenChange={sheets.payment.setOpen}
        card={card}
        currencies={currencies}
        defaultCurrency={baseCurrency}
        minimumPayment={firstStatement?.minimumPayment}
        closingBalance={firstStatement?.closingBalance}
      />
      <InstrumentHistorySheet
        open={sheets.history.open}
        onOpenChange={sheets.history.setOpen}
        target={{ kind: "card", id: card.id }}
        display={money}
        helpSheetKey={FINANCE_SHEET_KEYS.cardHistory}
      />
      <ReconciliationSheet
        open={sheets.reconciliation.open}
        onOpenChange={sheets.reconciliation.setOpen}
        target={reconciliationTarget}
        balances={balanceOptions}
        display={money}
        helpSheetKey={FINANCE_SHEET_KEYS.cardReconciliation}
      />
    </>
  )
}
