import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { StatementMovementRow } from "@/src/modules/finance/transactions/components/transactions-list/statement-movement-row"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { StatementMovementRowModel } from "@/src/modules/finance/transactions/lib/transaction/statement-movement"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "en-US",
}

function movement(
  overrides: Partial<StatementMovementRowModel> = {}
): StatementMovementRowModel {
  return {
    title: "Comercio Ejemplo",
    date: "2026-10-20T15:30:00.000Z",
    amount: "1200.00",
    currency: "DOP",
    type: "DEBIT",
    ...overrides,
  }
}

function render(line: StatementMovementRowModel, isLast?: boolean): string {
  return renderToStaticMarkup(
    createElement(StatementMovementRow, {
      movement: line,
      display: DISPLAY,
      isLast,
    })
  )
}

describe("StatementMovementRow", () => {
  it("pinta la linea con el signo que le toca al gasto", () => {
    const html = render(movement())

    assert.match(html, /Comercio Ejemplo/)
    assert.match(html, /lucide-arrow-down-left/)
    assert.match(html, /border-color:var\(--destructive\)/)
    assert.match(html, /1,200\.00/)
  })

  it("una linea sin monto no lleva signo", () => {
    const html = render(movement({ amount: null }))

    assert.doesNotMatch(html, /1,200\.00/)
    assert.match(html, /lucide-arrow-down-left/)
  })

  it("la transferencia usa su propia marca", () => {
    assert.match(
      render(movement({ type: "TRANSFER" })),
      /lucide-arrow-left-right/
    )
  })

  it("el monto de una transferencia lleva el color de transferencia", () => {
    assert.match(
      render(movement({ type: "TRANSFER" })),
      /tabular-nums text-info/
    )
  })

  it("el pago de tarjeta usa la marca de operación", () => {
    assert.match(
      render(movement({ type: "CARD_PAYMENT" })),
      /lucide-arrow-left-right/
    )
  })

  it("la ultima linea de la lista no arrastra el borde de separacion", () => {
    const html = render(movement(), false)

    assert.match(html, /border-b border-border\/60/)
  })
})
