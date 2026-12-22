import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { CardProductFull } from "@/src/modules/finance/shared/components/product-rows/card-product-full"
import type { FinanceCardDisplayBalance } from "@/src/modules/finance/shared/lib/instruments/cards/card-balances"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"

const display: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: false,
  compactNumbers: false,
  locale: "es-DO",
}

const balance: FinanceCardDisplayBalance = {
  id: "bal-1",
  currency: "DOP",
  balance: "1500",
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
  balances?: FinanceCardDisplayBalance[]
  disabled?: boolean
}): string {
  return renderToStaticMarkup(
    createElement(CardProductFull, {
      card: card(overrides.cardOverrides),
      display,
      balances: overrides.balances ?? [],
      disabled: overrides.disabled ?? false,
    })
  )
}

describe("CardProductFull", () => {
  it("pinta la tarjeta sin saldos como Sin saldo", () => {
    const markup = render({})
    assert.match(markup, /Visa Oro/)
    assert.match(markup, /Sin saldo/)
    assert.match(markup, /Disponible/)
  })

  it("llama Saldo a una tarjeta de débito", () => {
    const markup = render({
      cardOverrides: { type: "DEBIT" },
      balances: [balance],
    })
    assert.match(markup, /Saldo/)
    assert.doesNotMatch(markup, /Disponible/)
  })

  it("avisa cuando el saldo de crédito no alcanza para medir la utilización", () => {
    const markup = render({ balances: [balance] })
    assert.match(markup, /Balance incompleto/)
  })

  it("no escribe los últimos cuatro cuando la tarjeta no los tiene", () => {
    assert.doesNotMatch(render({ cardOverrides: { lastFour: null } }), /4242/)
  })

  it("bloquea la tarjeta y pinta el candado cuando está en uso", () => {
    const markup = render({ disabled: true })
    assert.match(markup, /cursor-not-allowed/)
    assert.match(markup, /opacity-45/)
    assert.match(markup, /En uso/)
  })

  it("no muestra el candado cuando la tarjeta está libre", () => {
    const markup = render({})
    assert.doesNotMatch(markup, /cursor-not-allowed/)
    assert.doesNotMatch(markup, /En uso/)
  })

  it("apila la institución y la red con el anillo del color de la tarjeta", () => {
    const markup = render({ cardOverrides: { color: "#123456" } })

    assert.match(markup, /data-slot="brand-logo-stack"/)
    assert.equal(markup.match(/data-slot="avatar"/g)?.length, 2)
    assert.match(markup, /aria-label="Banco"/)
    assert.match(markup, /aria-label="Visa"/)
    assert.match(markup, /margin-left:-7px/)
    assert.equal(markup.match(/--tw-ring-color:#123456/g)?.length, 2)
    assert.doesNotMatch(markup, /inline-flex items-center gap-1"/)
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
