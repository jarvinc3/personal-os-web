import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { TransactionInstrument } from "@/src/modules/finance/transactions/components/transaction-form/transaction-instrument"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"

function transaction(
  overrides: Partial<FinanceTransaction> = {}
): FinanceTransaction {
  return {
    id: "tx-1",
    type: "DEBIT",
    status: "CONFIRMED",
    editable: "FULL",
    amount: "10",
    currency: "DOP",
    ledgerAmount: "10",
    ledgerCurrency: "DOP",
    amountBaseCurrency: "10",
    exchangeRate: null,
    accountId: "acc-1",
    accountName: "Cuenta sueldo",
    cardId: null,
    cardName: null,
    categoryId: null,
    merchant: null,
    notes: null,
    source: "MANUAL",
    transactionDate: "2026-10-20T12:00:00.000Z",
    description: null,
    transferGroupId: null,
    transferToAccountId: null,
    transferToAccountName: null,
    transferToCardId: null,
    transferToCardName: null,
    ...overrides,
  }
}

function render(item: FinanceTransaction, suffix?: string): string {
  return renderToStaticMarkup(
    createElement(TransactionInstrument, { transaction: item, suffix })
  )
}

describe("TransactionInstrument", () => {
  it("nombra la cuenta y agrega el sufijo que le pasan", () => {
    const html = render(transaction(), "14:30")

    assert.match(html, /Cuenta sueldo/)
    assert.match(html, /14:30/)
  })

  it("un movimiento sin cuenta ni tarjeta no pinta nada", () => {
    assert.equal(render(transaction({ accountName: null, cardName: null })), "")
  })

  it("la tarjeta se pinta con su red", () => {
    const html = render(
      transaction({
        accountName: null,
        cardId: "card-1",
        cardName: "Visa Oro",
        network: "VISA",
      })
    )

    assert.match(html, /Visa Oro/)
    assert.match(html, /aria-label="Visa"/)
  })

  it("sin sufijo no agrega texto extra", () => {
    assert.doesNotMatch(render(transaction()), /<span class="shrink-0">/)
    assert.match(render(transaction(), "14:30"), /<span class="shrink-0">14:30/)
  })
})
