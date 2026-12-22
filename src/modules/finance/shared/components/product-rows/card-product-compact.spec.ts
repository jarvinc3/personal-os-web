import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { CardProductCompact } from "@/src/modules/finance/shared/components/product-rows/card-product-compact"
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

function render(overrides: {
  cardOverrides?: Partial<FinanceCard>
  disabled?: boolean
  selected?: boolean
  trailingNote?: string
  balance?: { amount: string; label: string }
}): string {
  return renderToStaticMarkup(
    createElement(CardProductCompact, {
      card: card(overrides.cardOverrides),
      display,
      balances: [],
      disabled: overrides.disabled ?? false,
      selected: overrides.selected ?? false,
      trailingNote: overrides.trailingNote,
      balance: overrides.balance,
    })
  )
}

describe("CardProductCompact", () => {
  it("llama Disponible al saldo de una tarjeta de crédito sin datos", () => {
    const markup = render({})
    assert.match(markup, /Visa Oro/)
    assert.match(markup, /Disponible/)
    assert.match(markup, /Sin saldo/)
    assert.match(markup, /4242/)
  })

  it("llama Saldo a una tarjeta de débito", () => {
    const markup = render({ cardOverrides: { type: "DEBIT" } })
    assert.match(markup, /Saldo/)
    assert.doesNotMatch(markup, /Disponible/)
  })

  it("prefiere el saldo ya formateado que le pasan", () => {
    const markup = render({
      balance: { amount: "RD$ 1,000", label: "Deuda" },
    })
    assert.match(markup, /RD\$ 1,000/)
    assert.match(markup, /Deuda/)
  })

  it("muestra la nota de la fila cuando la hay", () => {
    assert.match(render({ trailingNote: "Vence hoy" }), /Vence hoy/)
    assert.doesNotMatch(render({}), /Vence hoy/)
  })

  it("escribe el tipo de tarjeta junto al nombre", () => {
    const markup = render({})
    assert.match(markup, /Visa Oro/)
    assert.match(markup, /Crédito/)
  })

  it("no escribe los últimos cuatro cuando la tarjeta no los tiene", () => {
    const markup = render({ cardOverrides: { lastFour: null } })
    assert.doesNotMatch(markup, /4242/)
  })

  it("bloquea la fila y pinta el candado cuando no se puede usar", () => {
    const markup = render({ disabled: true })
    assert.match(markup, /cursor-not-allowed/)
    assert.match(markup, /opacity-45/)
    assert.match(markup, /En uso/)
  })

  it("no muestra el candado cuando la tarjeta está disponible", () => {
    const markup = render({})
    assert.doesNotMatch(markup, /cursor-not-allowed/)
    assert.doesNotMatch(markup, /En uso/)
  })

  it("apila la institución y la red con el anillo del color de la tarjeta", () => {
    const markup = render({ cardOverrides: { color: "#0f5132" } })

    assert.match(markup, /data-slot="brand-logo-stack"/)
    assert.equal(markup.match(/data-slot="avatar"/g)?.length, 2)
    assert.match(markup, /aria-label="Banco"/)
    assert.match(markup, /aria-label="Visa"/)
    assert.match(markup, /margin-left:-6px/)
    assert.equal(markup.match(/--tw-ring-color:#0f5132/g)?.length, 2)
    assert.match(markup, /gap-2\.5/)
    assert.ok(
      markup.indexOf('aria-label="Banco"') < markup.indexOf('aria-label="Visa"')
    )
  })

  it("usa el anillo de la tarjeta oscura cuando no tiene color propio", () => {
    const markup = render({ cardOverrides: { color: null } })

    assert.equal(markup.match(/ring-2 ring-zinc-900/g)?.length, 2)
    assert.doesNotMatch(markup, /--tw-ring-color/)
  })
})
