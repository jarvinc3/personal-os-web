import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { CardVisual } from "@/src/modules/finance/cards/components/card-visual"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"

const display: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: false,
  compactNumbers: false,
  locale: "es-DO",
}

function card(overrides: Partial<FinanceCard> = {}): FinanceCard {
  return {
    id: "card-1",
    institutionId: "inst-1",
    institutionName: "Banco",
    accountId: null,
    accountName: null,
    name: "Visa Oro",
    type: "CREDIT",
    network: "VISA",
    lastFour: "4242",
    statementClosingDay: null,
    paymentDueDay: null,
    nextStatementDate: null,
    nextPaymentDueDate: null,
    color: "#111111",
    isActive: true,
    balances: [],
    ...overrides,
  }
}

function render(overrides: Partial<FinanceCard> = {}): string {
  return renderToStaticMarkup(
    createElement(CardVisual, {
      card: card(overrides),
      balances: [],
      display,
    })
  )
}

describe("CardVisual", () => {
  it("apila la institución y la red en la cara de la tarjeta", () => {
    const markup = render()

    assert.match(markup, /data-slot="brand-logo-stack"/)
    assert.equal(markup.match(/data-slot="avatar"/g)?.length, 2)
    assert.match(markup, /aria-label="Banco"/)
    assert.match(markup, /aria-label="Visa"/)
    assert.match(markup, /margin-left:-7px/)
    assert.ok(
      markup.indexOf('aria-label="Banco"') < markup.indexOf('aria-label="Visa"')
    )
    assert.doesNotMatch(markup, /inline-flex items-center gap-1"/)
  })

  it("adapta el anillo al color propio de la tarjeta", () => {
    const markup = render({ color: "#f6c343" })

    assert.equal(markup.match(/--tw-ring-color:#f6c343/g)?.length, 2)
    assert.match(markup, /aria-label="Banco"/)
    assert.match(markup, /aria-label="Visa"/)
  })

  it("usa el anillo oscuro cuando la tarjeta no tiene color propio", () => {
    const markup = render({ color: null })

    assert.equal(markup.match(/ring-2 ring-zinc-900/g)?.length, 2)
    assert.doesNotMatch(markup, /--tw-ring-color/)
  })
})
