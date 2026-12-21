"use client"

import { CardPaymentSheet } from "@/src/modules/finance/cards/components/card-payment-sheet"
import type { CardRowSheetsState } from "@/src/modules/finance/cards/hooks/use-card-row-sheets"
import { CardBalanceSheet } from "@/src/modules/finance/catalog"
import {
  ReconciliationSheet,
  reconciliationTargetForCurrency,
  type ReconciliationBalance,
  type ReconciliationSheetTarget,
} from "@/src/modules/finance/reconciliation"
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

type CardReconciliationSelection = {
  balances: readonly ReconciliationBalance[]
  target: ReconciliationSheetTarget
}

function cardReconciliationSelection({
  card,
  accounts,
  currency,
  fallbackCurrency,
}: {
  card: FinanceCard | null
  accounts: readonly FinanceAccount[]
  currency: string | null
  fallbackCurrency: string
}): CardReconciliationSelection | null {
  if (!card) {
    return null
  }
  const balances = resolveCardDisplayBalances(card, accounts)
  const primary = balances[0]
  return {
    balances,
    target: reconciliationTargetForCurrency({
      target: {
        kind: "card",
        id: card.id,
        currency: primary?.currency ?? fallbackCurrency,
        name: card.name,
        balance: primary?.balance ?? "0",
      },
      balances,
      currency,
    }),
  }
}

export function CardRowSheets({
  sheets,
  accounts,
  money,
  defaultCurrency,
}: CardRowSheetsProps) {
  const { balancingCard, payingCard, historyCard, reconcilingCard } = sheets
  const reconciliation = cardReconciliationSelection({
    card: reconcilingCard,
    accounts,
    currency: sheets.reconciliationCurrency,
    fallbackCurrency: money.currency,
  })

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
      {reconcilingCard && reconciliation ? (
        <ReconciliationSheet
          open={sheets.cardReconciliation.open}
          onOpenChange={sheets.cardReconciliation.setOpen}
          target={reconciliation.target}
          balances={reconciliation.balances}
          display={money}
          helpSheetKey={FINANCE_SHEET_KEYS.cardReconciliation}
        />
      ) : null}
    </>
  )
}
