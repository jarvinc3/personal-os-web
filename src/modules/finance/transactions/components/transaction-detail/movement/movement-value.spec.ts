import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { MovementValue } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-value"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "en-US",
}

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
    accountName: null,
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

function render(input: {
  item?: FinanceTransaction
  sign?: "+" | "−" | null
  rateLabel?: string | null
  partial?: boolean
  paired?: boolean
  isInactive?: boolean
  isReversed?: boolean
}): string {
  return renderToStaticMarkup(
    createElement(MovementValue, {
      transaction: input.item ?? transaction(),
      display: DISPLAY,
      amount: "10",
      currency: "DOP",
      sign: input.sign ?? null,
      rateLabel: input.rateLabel ?? null,
      partial: input.partial ?? false,
      paired: input.paired ?? false,
      isInactive: input.isInactive ?? false,
      isReversed: input.isReversed ?? false,
    })
  )
}

describe("MovementValue", () => {
  it("sin signo deja el monto sin prefijo", () => {
    const html = render({ sign: null })

    assert.doesNotMatch(html, /[+−]/)
  })

  it("con signo lo antepone al monto", () => {
    assert.match(render({ sign: "+" }), /\+/)
  })

  it("muestra la tasa del cambio cuando la operacion la trae", () => {
    assert.match(render({ rateLabel: "1 DOP = 0.017 USD" }), /0\.017 USD/)
  })

  it("avisa del posible duplicado", () => {
    const html = render({
      item: transaction({ possibleDuplicateOfId: "tx-0" }),
    })

    assert.match(html, /Duplicado/)
  })

  it("distingue la reversa parcial de la reversa completa", () => {
    assert.match(render({ partial: true }), /Reversa parcial/)
    assert.match(render({ paired: true }), /Revertido/)
    assert.match(render({ isReversed: true }), /Revertido/)
  })

  it("un movimiento inactivo se tacha", () => {
    assert.match(render({ isInactive: true }), /line-through/)
  })

  it("sin avisos no pinta ninguna etiqueta", () => {
    assert.doesNotMatch(render({}), /Duplicado|Reversa|Revertido/)
  })
})
