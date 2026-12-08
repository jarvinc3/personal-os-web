import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ReceivableCard } from "@/src/modules/finance/receivables/components/receivable-card"
import type { PublicReceivableShareItem } from "@/src/modules/finance/receivables/lib/public-receivable-share"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const RECEIVABLE: FinanceReceivable = {
  id: "receivable-1",
  debtorName: "Ana",
  description: "Préstamo",
  amount: "1000.00",
  paidAmount: "400.00",
  creditBalance: "0",
  writtenOffAmount: "0",
  writtenOffAt: null,
  currency: "DOP",
  dueDate: "2026-11-20",
  status: "PARTIAL",
}

const SHARED_ITEM: PublicReceivableShareItem = {
  ref: "share-1",
  concept: "Cena",
  createdAt: "2026-10-01T12:00:00.000Z",
  dueDate: null,
  amount: "5000.00",
  paid: "1000.00",
  pending: "4000.00",
  currency: "DOP",
  status: "PARTIAL",
  note: null,
  payments: [],
}

function render(input: {
  shared?: boolean
  selected?: boolean
  selection?: { selected: boolean }
  href?: string
}): string {
  return renderToStaticMarkup(
    createElement(ReceivableCard, {
      source: input.shared
        ? { kind: "shared", item: SHARED_ITEM }
        : { kind: "receivable", receivable: RECEIVABLE },
      display: DISPLAY,
      selected: input.selected,
      selection: input.selection,
      href: input.href,
    })
  )
}

describe("ReceivableCard", () => {
  it("pinta el cobro del dueno con lo cobrado y el total", () => {
    const html = render({})

    assert.match(html, /Ana/)
    assert.match(html, /400\.00/)
    assert.match(html, /1,000\.00/)
  })

  it("pinta igual un cobro visto desde un link compartido", () => {
    const html = render({ shared: true })

    assert.match(html, /Cena/)
    assert.match(html, /1,000\.00/)
  })

  it("la seleccion de la lista pinta su marca vacia", () => {
    const fromSelection = render({ selection: { selected: false } })

    assert.match(fromSelection, /border-border bg-background/)
    assert.doesNotMatch(fromSelection, /lucide-check/)
  })

  it("la marca de la tarjeta elegida muestra el check", () => {
    assert.match(render({ selected: true }), /lucide-check/)
  })

  it("sin seleccion no hay marca", () => {
    assert.doesNotMatch(render({}), /aria-hidden="true"[^>]*rounded-full/)
  })

  it("con enlace navega al detalle del cobro", () => {
    assert.match(
      render({ href: "/finance/receivables/receivable-1" }),
      /href="\/finance\/receivables\/receivable-1"/
    )
  })
})
