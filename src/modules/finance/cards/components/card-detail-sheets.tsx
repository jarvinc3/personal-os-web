"use client"

import { CardPaymentSheet } from "@/src/modules/finance/cards/components/card-payment-sheet"
import type { CardDetailSheetParams } from "@/src/modules/finance/cards/hooks/use-card-detail-sheets"
import { CardBalanceSheet } from "@/src/modules/finance/catalog"
import { ReconciliationSheet } from "@/src/modules/finance/reconciliation"
import { InstrumentHistorySheet } from "@/src/modules/finance/shared/components/instrument-history-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type {
  FinanceCard,
  FinanceCardStatement,
} from "@/src/modules/finance/shared/types/entities"

type CardDetailSheetsProps = {
  card: FinanceCard
  money: FinanceMoneyDisplay
  baseCurrency: string
  currencies: readonly string[]
  primaryBalance: { balance: string } | undefined
  firstStatement: FinanceCardStatement | undefined
  sheets: CardDetailSheetParams
}

/** Balance, payment, history and reconciliation sheets of the card. */
export function CardDetailSheets({
  card,
  money,
  baseCurrency,
  currencies,
  primaryBalance,
  firstStatement,
  sheets,
}: CardDetailSheetsProps) {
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
        target={{
          kind: "card",
          id: card.id,
          currency: money.currency,
          name: card.name,
          balance: primaryBalance?.balance ?? "0",
        }}
        display={money}
        helpSheetKey={FINANCE_SHEET_KEYS.cardReconciliation}
      />
    </>
  )
}
