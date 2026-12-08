import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { MovementLeading } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-leading"
import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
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
  item: FinanceTransaction
  icon?: string
  size?: number
}): string {
  return renderToStaticMarkup(
    createElement(MovementLeading, {
      transaction: input.item,
      icon: input.icon,
      isTransfer: false,
      sign: "−",
      title: "Compra",
      size: input.size ?? 28,
    })
  )
}

describe("MovementLeading", () => {
  it("el logo del comercio manda sobre el emoji de la categoria", () => {
    const element = MovementLeading({
      transaction: transaction({
        merchantLogoUrl: "https://cdn.test/logo.png",
      }),
      icon: "comida",
      isTransfer: false,
      sign: "−",
      title: "Compra",
      size: 28,
    })

    assert.equal((element as { type: unknown }).type, BrandLogo)
  })

  it("sin logo pinta el emoji con el tamano de su tipografia", () => {
    assert.match(render({ item: transaction(), icon: "comida" }), /text-base/)
    assert.match(
      render({ item: transaction(), icon: "comida", size: 16 }),
      /text-sm/
    )
  })

  it("sin logo ni emoji cae en la marca del tipo", () => {
    const html = render({ item: transaction() })

    assert.match(html, /lucide-arrow-down-left/)
  })
})
