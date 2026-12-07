import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { FinanceBudget } from "@/src/modules/finance/shared/types/entities.types"
import { budgetCategoryIds, toBudgetFormValues } from "./budget-form-values.ts"

const BUDGET = {
  id: "budget-1",
  categoryId: "cat-1",
  periodType: "CUSTOM",
  periodStart: "2026-03-01T00:00:00.000Z",
  periodEnd: "2026-03-31T00:00:00.000Z",
  amountLimit: "500.00",
  alertThresholdPct: 50,
  includeChildren: false,
  rollover: "FULL",
  recurring: true,
} as FinanceBudget

describe("budgetCategoryIds", () => {
  it("returns nothing without a budget", () => {
    assert.deepEqual(budgetCategoryIds(null), [])
  })

  it("prefers the joined categories", () => {
    assert.deepEqual(
      budgetCategoryIds({
        ...BUDGET,
        categories: [{ id: "cat-1" }, { id: "cat-2" }],
      } as FinanceBudget),
      ["cat-1", "cat-2"]
    )
  })

  it("falls back to the single category", () => {
    assert.deepEqual(
      budgetCategoryIds({ ...BUDGET, categories: [] } as FinanceBudget),
      ["cat-1"]
    )
  })

  it("returns nothing when the budget has no category", () => {
    assert.deepEqual(
      budgetCategoryIds({ ...BUDGET, categoryId: null } as FinanceBudget),
      []
    )
  })
})

describe("toBudgetFormValues", () => {
  it("copies the saved budget", () => {
    assert.deepEqual(toBudgetFormValues({ budget: BUDGET, monthStartDay: 1 }), {
      categoryIds: ["cat-1"],
      periodType: "CUSTOM",
      periodStart: "2026-03-01",
      periodEnd: "2026-03-31",
      amountLimit: "500.00",
      alertThresholdPct: "50",
      includeChildren: false,
      rollover: "FULL",
      recurring: true,
    })
  })

  it("starts a new monthly budget with the default threshold", () => {
    const values = toBudgetFormValues({ budget: null, monthStartDay: 1 })

    assert.deepEqual(values.categoryIds, [])
    assert.equal(values.periodType, "MONTHLY")
    assert.equal(values.amountLimit, "")
    assert.equal(values.alertThresholdPct, "80")
    assert.equal(values.includeChildren, true)
    assert.equal(values.rollover, "NONE")
    assert.equal(values.recurring, false)
    assert.match(values.periodStart, /^\d{4}-\d{2}-\d{2}$/)
  })
})
