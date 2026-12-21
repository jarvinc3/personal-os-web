import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { formatTransactionDate } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { TransactionDetailHeader } from "@/src/modules/finance/transactions/components/transaction-detail/transaction-detail-header"

const display: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const transaction: FinanceTransaction = {
  id: "tx-1",
  type: "DEBIT",
  status: "CONFIRMED",
  editable: "FULL",
  amount: "10.00",
  currency: "DOP",
  ledgerAmount: "10.00",
  ledgerCurrency: "DOP",
  amountBaseCurrency: "10.00",
  exchangeRate: null,
  accountId: "acc-1",
  accountName: "Ahorros",
  cardId: "card-1",
  cardName: "Visa Premia",
  categoryId: null,
  merchant: null,
  notes: null,
  source: "MANUAL",
  transactionDate: "2026-12-16T12:00:00.000Z",
  description: "Compra de la semana",
  transferGroupId: null,
  transferToAccountId: null,
  transferToAccountName: null,
  transferToCardId: null,
  transferToCardName: null,
}

function renderHeader(movement: FinanceTransaction = transaction): string {
  return renderToStaticMarkup(
    createElement(TransactionDetailHeader, {
      transaction: movement,
      display,
      categories: [],
    })
  )
}

describe("TransactionDetailHeader", () => {
  it("muestra la fecha sin repetir el nombre del producto al pie", () => {
    const html = renderHeader()

    assert.match(
      html,
      new RegExp(formatTransactionDate(transaction.transactionDate, "es-DO"))
    )
    assert.doesNotMatch(html, /Visa Premia/)
    assert.doesNotMatch(html, /Ahorros/)
  })

  it("un pago de tarjeta muestra la ruta de la cuenta a la tarjeta y el subtítulo Pago de tarjeta", () => {
    const html = renderHeader({
      ...transaction,
      type: "CARD_PAYMENT",
      transferGroupId: "tg-card",
      cardId: null,
      cardName: null,
      accountId: "acc-1",
      accountName: "Cuenta BHD ****0016",
      transferToCardId: "card-1",
      transferToCardName: "Visa Premia ****0016",
    })

    assert.match(html, /Cuenta BHD \*\*\*\*0016 → Visa Premia \*\*\*\*0016/)
    assert.match(html, /Pago de tarjeta/)
    assert.doesNotMatch(html, /Transferencia/)
  })
})
