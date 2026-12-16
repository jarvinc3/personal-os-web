"use client"

import { CardPaymentSheet } from "@/src/modules/finance/cards/components/card-payment-sheet"
import type { CardRowSheetsState } from "@/src/modules/finance/cards/hooks/use-card-row-sheets"
import { CardBalanceSheet } from "@/src/modules/finance/catalog"
import { ReconciliationSheet } from "@/src/modules/finance/reconciliation"
import { InstrumentHistorySheet } from "@/src/modules/finance/shared/components/instrument-history-sheet"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { resolveCardDisplayBalances } from "@/src/modules/finance/shared/lib/instruments/cards/card-balances"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
} from "@/src/modules/finance/shared/types/entities.types"

type CardRowSheetsProps = {
  sheets: CardRowSheetsState
  accounts: readonly FinanceAccount[]
  money: FinanceMoneyDisplay
  defaultCurrency: string
}

function payingCurrencies(
  card: FinanceCard,
  accounts: readonly FinanceAccount[],
  fallbackCurrency: string
): readonly string[] {
  const currencies = resolveCardDisplayBalances(card, accounts).map(
    (balance) => balance.currency
  )
  return currencies.length > 0 ? currencies : [fallbackCurrency]
}

export function CardRowSheets({
  sheets,
  accounts,
  money,
  defaultCurrency,
}: CardRowSheetsProps) {
  const { balancingCard, payingCard, historyCard, reconcilingCard } = sheets
  const reconcilingBalance = reconcilingCard
    ? resolveCardDisplayBalances(reconcilingCard, accounts)[0]
    : undefined

  return (
    <>
      <CardBalanceSheet
        open={sheets.cardBalance.open && Boolean(balancingCard)}
        onOpenChange={sheets.cardBalance.setOpen}
        pending={Boolean(sheets.cardBalance.sheetId) && !balancingCard}
        card={balancingCard}
        defaultCurrency={defaultCurrency}
        display={money}
      />
      {payingCard ? (
        <CardPaymentSheet
          open={sheets.cardPayment.open}
          onOpenChange={sheets.cardPayment.setOpen}
          card={payingCard}
          currencies={payingCurrencies(payingCard, accounts, money.currency)}
          defaultCurrency={defaultCurrency}
        />
      ) : null}
      {historyCard ? (
        <InstrumentHistorySheet
          open={sheets.cardHistory.open}
          onOpenChange={sheets.cardHistory.setOpen}
          target={{ kind: "card", id: historyCard.id }}
          display={money}
          helpSheetKey={FINANCE_SHEET_KEYS.cardHistory}
        />
      ) : null}
      {reconcilingCard ? (
        <ReconciliationSheet
          open={sheets.cardReconciliation.open}
          onOpenChange={sheets.cardReconciliation.setOpen}
          target={{
            kind: "card",
            id: reconcilingCard.id,
            currency: reconcilingBalance?.currency ?? money.currency,
            name: reconcilingCard.name,
            balance: reconcilingBalance?.balance ?? "0",
          }}
          display={money}
          helpSheetKey={FINANCE_SHEET_KEYS.cardReconciliation}
        />
      ) : null}
    </>
  )
}
