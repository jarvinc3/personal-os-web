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
      } as Partial<FinanceBudget>)
    )

    assert.match(html, /lucide-chart-pie/)
  })
})
