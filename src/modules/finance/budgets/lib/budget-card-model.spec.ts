import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { FinanceBudget } from "@/src/modules/finance/shared/types/entities.types.ts"
import { budgetCardModel, budgetCategoryLabel } from "./budget-card-model.ts"

const DISPLAY = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es",
}

const BUDGET: FinanceBudget = {
  id: "budget-1",
  name: "Comida",
  categoryId: "category-1",
  category: {
    id: "category-1",
    name: "Comida",
    icon: "icons/utensils",
    color: "#f97316",
  },
  periodType: "MONTHLY",
  periodStart: "2026-10-01",
  periodEnd: "2026-10-31",
  amountLimit: "10000",
  amountSpent: "4000",
  alertThresholdPct: 80,
}

describe("budgetCardModel", () => {
  it("takes the category name, icon and color", () => {
    const model = budgetCardModel(BUDGET, DISPLAY)

    assert.equal(model.title, "Comida")
    assert.equal(model.emoji, "icons/utensils")
    assert.equal(model.accentColor, "#f97316")
    assert.equal(model.progress, 40)
    assert.equal(model.tone, "info")
    assert.equal(model.currentAmount, "4000")
    assert.equal(model.targetAmount, "10000")
    assert.equal(model.remaining, 6000)
  })

  it("warns at the alert threshold and flags an exceeded budget", () => {
    const warning = budgetCardModel({ ...BUDGET, amountSpent: "8500" }, DISPLAY)
    assert.equal(warning.tone, "warning")
    assert.equal(warning.badge.label, "Alerta")

    const exceeded = budgetCardModel(
      { ...BUDGET, amountSpent: "12000" },
      DISPLAY
    )
    assert.equal(exceeded.tone, "danger")
    assert.equal(exceeded.badge.label, "Excedido")
    assert.equal(exceeded.remaining, -2000)
  })

  it("prefers the category list over the single category", () => {
    const model = budgetCardModel(
      {
        ...BUDGET,
        categories: [
          { id: "category-2", name: "Transporte", icon: null, color: null },
          { id: "category-3", name: "Casa", icon: null, color: null },
        ],
      },
      DISPLAY
    )

    assert.equal(model.title, "Transporte, Casa")
  })

  it("falls back to the budget name when there is no category", () => {
    const model = budgetCardModel(
      { ...BUDGET, name: "General", category: null },
      DISPLAY
    )

    assert.equal(model.title, "General")
    assert.equal(model.emoji, undefined)
  })

  it("leaves progress empty when an amount is unreadable", () => {
    const model = budgetCardModel({ ...BUDGET, amountSpent: "nope" }, DISPLAY)

    assert.equal(model.progress, null)
    assert.equal(model.currentAmount, "nope")
    assert.equal(model.remaining, null)
    assert.equal(model.tone, "info")
  })
})

describe("cabecera del presupuesto", () => {
  it("sin nombre ni categoria usa el titulo de reserva", () => {
    assert.equal(
      budgetCategoryLabel({
        ...BUDGET,
        name: null,
        categoryId: null,
        category: null,
        categories: [],
      } as FinanceBudget),
      "Categoría"
    )
  })

  it("sin umbral guardado se compara contra el ochenta por ciento", () => {
    const model = budgetCardModel(
      { ...BUDGET, alertThresholdPct: null, amountSpent: "8500" },
      DISPLAY
    )

    assert.equal(model.tone, "warning")
  })

  it("un periodo que la app no conoce se muestra tal cual", () => {
    const model = budgetCardModel(
      { ...BUDGET, periodType: "FORTNIGHTLY" } as FinanceBudget,
      DISPLAY
    )

    assert.equal(model.period, "FORTNIGHTLY")
  })
})
