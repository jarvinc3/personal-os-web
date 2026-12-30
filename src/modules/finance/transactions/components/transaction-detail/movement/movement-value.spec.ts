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
  isTransfer?: boolean
  rateLabel?: string | null
  timeLabel?: string | null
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
      isTransfer: input.isTransfer ?? false,
      rateLabel: input.rateLabel ?? null,
      timeLabel: input.timeLabel ?? null,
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

  it("el monto de una transferencia lleva el color de transferencia", () => {
    assert.match(render({ isTransfer: true }), /text-info/)

    const signed = render({ isTransfer: true, sign: "−" })
    assert.match(signed, /text-info/)
    assert.match(signed, /−/)
    assert.doesNotMatch(signed, /text-destructive/)
  })

  it("el monto de un gasto conserva el color de su signo", () => {
    const html = render({ sign: "−" })

    assert.match(html, /text-destructive/)
    assert.doesNotMatch(html, /text-info/)
  })

  it("muestra la tasa del cambio cuando la operacion la trae", () => {
    assert.match(render({ rateLabel: "1 DOP = 0.017 USD" }), /0\.017 USD/)
  })

  it("muestra la hora despues del monto", () => {
    const html = render({ timeLabel: "14:30" })

    assert.ok(html.indexOf("10.00") < html.indexOf("14:30"))
    assert.doesNotMatch(render({}), /14:30/)
  })

  it("avisa del posible duplicado con un icono junto al estado", () => {
    const html = render({
      item: transaction({ possibleDuplicateOfId: "tx-0" }),
    })

    assert.match(html, /role="img"[^>]*aria-label="¿Duplicado\?"/)
    assert.match(html, /lucide-copy/)
    assert.match(html, /aria-label="Completado"/)
    assert.doesNotMatch(html, /data-slot="badge"/)
  })

  it("distingue la reversa parcial de la reversa completa solo con iconos", () => {
    const partial = render({ partial: true, isReversed: true })

    assert.match(partial, /aria-label="Reversa parcial"/)
    assert.doesNotMatch(partial, /Revertido/)
    assert.match(render({ paired: true }), /aria-label="Revertido"/)
    assert.match(render({ isReversed: true }), /aria-label="Revertido"/)
    assert.doesNotMatch(partial, /data-slot="badge"/)
    assert.doesNotMatch(render({ paired: true }), /data-slot="badge"/)
  })

  it("un movimiento inactivo se tacha", () => {
    assert.match(render({ isInactive: true }), /line-through/)
  })

  it("sin avisos no pinta ninguna etiqueta", () => {
    assert.doesNotMatch(render({}), /Duplicado|Reversa|Revertido/)
  })
})
