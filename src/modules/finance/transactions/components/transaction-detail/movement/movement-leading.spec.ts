import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { MovementLeading } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-leading"
import { MovementTypeMark } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-type-mark"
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
  variant?: "plain" | "surface"
}): string {
  return renderToStaticMarkup(
    createElement(MovementLeading, {
      transaction: input.item,
      icon: input.icon,
      isTransfer: false,
      sign: "−",
      title: "Compra",
      size: input.size ?? 28,
      variant: input.variant,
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

  it("en una fila el emoji va sobre un circulo con borde del color del tipo", () => {
    const html = render({
      item: transaction({ type: "CREDIT" }),
      icon: "comida",
      variant: "surface",
    })

    assert.match(html, /border-color:var\(--success\)/)
    assert.match(html, /comida/)
    assert.doesNotMatch(html, /lucide-arrow-up-right/)
    assert.doesNotMatch(
      render({ item: transaction(), icon: "comida" }),
      /rounded-full/
    )
  })

  it("en una fila la marca del tipo va sobre un circulo de su color", () => {
    const html = render({ item: transaction(), variant: "surface" })

    assert.match(html, /border-color:var\(--destructive\)/)
    assert.match(html, /lucide-arrow-down-left/)
  })

  it("en una fila el logo del comercio va dentro del circulo del tipo", () => {
    const element = MovementLeading({
      transaction: transaction({
        merchantLogoUrl: "https://cdn.test/logo.png",
      }),
      icon: undefined,
      isTransfer: false,
      sign: "−",
      title: "Compra",
      size: 28,
      variant: "surface",
    }) as {
      type: unknown
      props: { children: { type: unknown; props: { size: number } } }
    }

    assert.equal(element.type, MovementTypeMark)
    assert.equal(element.props.children.type, BrandLogo)
    assert.equal(element.props.children.props.size, 36)
  })
})
