import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  boundsForPeriod,
  budgetPctUsed,
  buildCreateBudgetBody,
  monthPeriodBounds,
} from "./budget-payloads.ts"

describe("buildCreateBudgetBody", () => {
  it("sends amountLimit as a number, not a money string", () => {
    const result = buildCreateBudgetBody({
      categoryId: "cat-1",
      periodType: "MONTHLY",
      periodStart: "2026-09-01",
      periodEnd: "2026-09-30",
      amountLimit: "100.50",
      alertThresholdPct: "80",
    })
    assert.equal(result.ok, true)
    if (!result.ok) {
      return
    }
    assert.equal(typeof result.body.amountLimit, "number")
    assert.equal(result.body.amountLimit, 100.5)
    assert.equal(typeof result.body.alertThresholdPct, "number")
    assert.equal(result.body.alertThresholdPct, 80)
    assert.equal(JSON.stringify(result.body).includes('"100.50"'), false)
    assert.equal("amountSpent" in result.body, false)
  })

  it("sends the full category set and the rollover options", () => {
    const builtBody = buildCreateBudgetBody({
      categoryIds: ["cat-1", "cat-2"],
      periodType: "MONTHLY",
      periodStart: "2026-09-01",
      periodEnd: "2026-09-30",
      amountLimit: "100",
      includeChildren: false,
      rollover: "SURPLUS",
      recurring: true,
    })
    assert.equal(builtBody.ok, true)
    if (!builtBody.ok) {
      return
    }
    assert.deepEqual(builtBody.body.categoryIds, ["cat-1", "cat-2"])
    assert.equal(builtBody.body.includeChildren, false)
    assert.equal(builtBody.body.rollover, "SURPLUS")
    assert.equal(builtBody.body.recurring, true)
  })

  it("prefers the listed ids over the single category and trims it", () => {
    const listed = buildCreateBudgetBody({
      categoryId: "cat-9",
      categoryIds: ["cat-1", "cat-2"],
      periodType: "MONTHLY",
      periodStart: "2026-09-01",
      periodEnd: "2026-09-30",
      amountLimit: "100",
    })
    assert.equal(listed.ok, true)
    if (!listed.ok) {
      return
    }
    assert.deepEqual(listed.body.categoryIds, ["cat-1", "cat-2"])

    const trimmed = buildCreateBudgetBody({
      categoryId: "  cat-1  ",
      periodType: "MONTHLY",
      periodStart: "2026-09-01",
      periodEnd: "2026-09-30",
      amountLimit: "100",
    })
    assert.equal(trimmed.ok, true)
    if (!trimmed.ok) {
      return
    }
    assert.deepEqual(trimmed.body.categoryIds, ["cat-1"])
  })

  it("rejects missing category, inverted dates, and NaN money", () => {
    assert.equal(
      buildCreateBudgetBody({
        periodType: "MONTHLY",
        periodStart: "2026-09-01",
        periodEnd: "2026-09-30",
        amountLimit: "10",
      }).ok,
      false
    )
    assert.equal(
      buildCreateBudgetBody({
        categoryId: "cat-1",
        periodType: "CUSTOM",
        periodStart: "2026-09-30",
        periodEnd: "2026-09-01",
        amountLimit: "10",
      }).ok,
      false
    )
    assert.equal(
      buildCreateBudgetBody({
        categoryId: "cat-1",
        periodType: "MONTHLY",
        periodStart: "2026-09-01",
        periodEnd: "2026-09-30",
        amountLimit: "nope",
      }).ok,
      false
    )
  })

  it("rejects alert thresholds outside the 0 to 100 range", () => {
    const baseInput = {
      categoryId: "cat-1",
      periodType: "MONTHLY",
      periodStart: "2026-09-01",
      periodEnd: "2026-09-30",
      amountLimit: "1290",
    }

    assert.deepEqual(
      buildCreateBudgetBody({ ...baseInput, alertThresholdPct: "1200" }),
      { ok: false, error: "El umbral debe estar entre 0 y 100" }
    )
    assert.deepEqual(
      buildCreateBudgetBody({ ...baseInput, alertThresholdPct: "-1" }),
      { ok: false, error: "El umbral debe estar entre 0 y 100" }
    )
  })

  it("rejects a threshold that is not a number", () => {
    assert.deepEqual(
      buildCreateBudgetBody({
        categoryId: "cat-1",
        periodType: "MONTHLY",
        periodStart: "2026-09-01",
        periodEnd: "2026-09-30",
        amountLimit: "1290",
        alertThresholdPct: "mucho",
      }),
      { ok: false, error: "Umbral inválido" }
    )
  })

  it("rejects a period the API does not know", () => {
    assert.deepEqual(
      buildCreateBudgetBody({
        categoryId: "cat-1",
        periodType: "DAILY",
        periodStart: "2026-09-01",
        periodEnd: "2026-09-30",
        amountLimit: "1290",
      }),
      { ok: false, error: "Periodo inválido" }
    )
  })

  it("requires both ends of the period", () => {
    assert.deepEqual(
      buildCreateBudgetBody({
        categoryId: "cat-1",
        periodType: "MONTHLY",
        periodStart: "  ",
        periodEnd: "2026-09-30",
        amountLimit: "1290",
      }),
      { ok: false, error: "Fechas obligatorias" }
    )
  })
})

describe("boundsForPeriod", () => {
  it("takes a two-week window for a biweekly budget", () => {
    assert.deepEqual(
      boundsForPeriod("BIWEEKLY", { now: new Date(2026, 8, 15) }),
      {
        periodStart: "2026-09-15",
        periodEnd: "2026-09-28",
      }
    )
  })

  it("takes the month window with the configured start day", () => {
    assert.deepEqual(
      boundsForPeriod("MONTHLY", {
        now: new Date(2026, 8, 20),
        monthStartDay: 15,
      }),
      { periodStart: "2026-09-15", periodEnd: "2026-10-14" }
    )
  })
})

describe("budgetPctUsed", () => {
  it("computes a number from money strings without treating the list as an array", () => {
    assert.equal(budgetPctUsed("25", "100"), 25)
    assert.equal(budgetPctUsed("0", "50"), 0)
    assert.equal(budgetPctUsed("10", "0"), null)
  })
})

describe("monthPeriodBounds", () => {
  it("uses calendar month bounds", () => {
    const bounds = monthPeriodBounds(new Date(2026, 8, 15))
    assert.equal(bounds.periodStart, "2026-09-01")
    assert.equal(bounds.periodEnd, "2026-09-30")
  })

  it("starts the month on the configured day", () => {
    const bounds = monthPeriodBounds(new Date(2026, 8, 20), 15)
    assert.equal(bounds.periodStart, "2026-09-15")
    assert.equal(bounds.periodEnd, "2026-10-14")
  })

  it("keeps the previous month when the start day is later", () => {
    const bounds = monthPeriodBounds(new Date(2026, 8, 10), 15)
    assert.equal(bounds.periodStart, "2026-08-15")
    assert.equal(bounds.periodEnd, "2026-09-14")
  })
})
