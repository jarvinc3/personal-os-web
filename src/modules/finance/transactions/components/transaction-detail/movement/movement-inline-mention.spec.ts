import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { MovementInlineMention } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-inline-mention"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"

const TRANSACTION: FinanceTransaction = {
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
  accountName: "Cuenta",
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
}

function render(input: {
  onPress?: () => void
  href?: string
  isInactive?: boolean
}): string {
  return renderToStaticMarkup(
    createElement(MovementInlineMention, {
      transaction: TRANSACTION,
      icon: "comida",
      isTransfer: false,
      sign: "−",
      title: "Compra",
      isInactive: input.isInactive ?? false,
      onPress: input.onPress,
      href: input.href,
    })
  )
}

describe("MovementInlineMention", () => {
  it("sin destino es solo una mencion en el texto", () => {
    const html = render({})

    assert.doesNotMatch(html, /<a |<button/)
    assert.match(html, /Compra/)
  })

  it("con onPress se pulsa como boton", () => {
    assert.match(render({ onPress: () => {} }), /<button/)
  })

  it("con href navega al detalle", () => {
    const html = render({ href: "/finance/transactions/tx-1" })

    assert.match(html, /<a [^>]*href="\/finance\/transactions\/tx-1"/)
  })

  it("un movimiento inactivo se apaga", () => {
    assert.match(render({ isInactive: true }), /opacity-50/)
  })
})
