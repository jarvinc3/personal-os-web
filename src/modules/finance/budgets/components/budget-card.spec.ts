import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { BudgetCard } from "@/src/modules/finance/budgets/components/budget-card"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceBudget } from "@/src/modules/finance/shared/types/entities.types"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

function budget(overrides: Partial<FinanceBudget> = {}): FinanceBudget {
  return {
    id: "budget-1",
    name: "Comida",
    categoryId: "cat-1",
    category: {
      id: "cat-1",
      name: "Comida",
      icon: "comida",
      color: "#AA0000",
    },
    periodType: "MONTHLY",
    periodStart: "2026-10-01",
    periodEnd: "2026-10-31",
    amountLimit: "5000.00",
    amountSpent: "2000.00",
    alertThresholdPct: 80,
    ...overrides,
  } as FinanceBudget
}

function render(item: FinanceBudget): string {
  return renderToStaticMarkup(
    createElement(BudgetCard, { budget: item, display: DISPLAY })
  )
}

describe("BudgetCard", () => {
  it("un presupuesto con emoji lo pinta delante del titulo", () => {
    const html = render(budget())

    assert.match(html, /comida/)
    assert.doesNotMatch(html, /lucide-chart-pie/)
  })

  it("sin emoji cae al icono de la card", () => {
    const html = render(
      budget({
        category: { id: "cat-1", name: "Comida", icon: null, color: null },
        categoryId: "cat-1",
      })
    )

    assert.match(html, /lucide-chart-pie/)
  })

  it("muestra lo que queda o el exceso con el periodo", () => {
    const pending = render(budget())

    assert.match(pending, /Quedan/)
    assert.match(pending, /3,000/)
    assert.match(pending, /Mensual/)

    const exceeded = render(budget({ amountSpent: "6000.00" }))

    assert.match(exceeded, /Excedido/)
    assert.match(exceeded, /1,000/)
  })
})
