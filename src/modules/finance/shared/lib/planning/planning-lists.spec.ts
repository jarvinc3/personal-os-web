import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  amountRatioPct,
  asFinanceArray,
  joinPlanningCaption,
  loanProgressSummary,
  monthlySavingsSuggestion,
  receivablePending,
  visibleReceivables,
} from "./planning-lists.ts"

describe("asFinanceArray", () => {
  it("returns the array payload as-is", () => {
    const rows = [{ id: "1" }, { id: "2" }]
    assert.deepEqual(asFinanceArray(rows), rows)
  })

  it("does not treat a paginated { items } object as the list", () => {
    const payload = { items: [{ id: "1" }], pagination: { page: 1 } }
    assert.deepEqual(asFinanceArray(payload), [])
  })

  it("returns empty for null or a plain object", () => {
    assert.deepEqual(asFinanceArray(null), [])
    assert.deepEqual(asFinanceArray({ id: "1" }), [])
  })
})

describe("amountRatioPct", () => {
  it("returns percent of numerator over denominator", () => {
    assert.equal(amountRatioPct("85", "100"), 85)
    assert.equal(amountRatioPct(0, 50), 0)
  })

  it("allows values over 100", () => {
    assert.equal(amountRatioPct("120", "100"), 120)
  })

  it("returns null when the total is missing or zero", () => {
    assert.equal(amountRatioPct("10", "0"), null)
    assert.equal(amountRatioPct("10", null), null)
    assert.equal(amountRatioPct("abc", "100"), null)
  })
})

describe("joinPlanningCaption", () => {
  it("joins non-empty parts", () => {
    assert.equal(
      joinPlanningCaption("Faltan $10", "", "15 oct"),
      "Faltan $10 · 15 oct"
    )
  })

  it("returns undefined when nothing is left", () => {
    assert.equal(joinPlanningCaption("  ", null), undefined)
  })
})

describe("loanProgressSummary", () => {
  it("uses the paid amount to calculate an active loan progress", () => {
    assert.deepEqual(
      loanProgressSummary({
        originalAmount: "100000",
        currentBalance: "90000",
        paidInstallments: 1,
        totalInstallments: 10,
      }),
      { paidOff: false, progress: 10 }
    )
  })

  it("falls back to installment progress when amounts cannot be parsed", () => {
    assert.deepEqual(
      loanProgressSummary({
        originalAmount: "invalid",
        currentBalance: "invalid",
        paidInstallments: 3,
        totalInstallments: 12,
      }),
      { paidOff: false, progress: 25 }
    )
  })

  it("marks a zero-balance loan as paid off", () => {
    assert.deepEqual(
      loanProgressSummary({
        originalAmount: "100",
        currentBalance: "0",
        paidInstallments: 10,
        totalInstallments: 10,
      }),
      { paidOff: true, progress: 100 }
    )
  })

  it("does not invent progress without amounts or installments", () => {
    assert.deepEqual(
      loanProgressSummary({
        originalAmount: "invalid",
        currentBalance: "invalid",
        paidInstallments: 0,
        totalInstallments: 0,
      }),
      { paidOff: false, progress: null }
    )
  })
})

describe("visibleReceivables", () => {
  it("hides CANCELLED and keeps PENDING and PAID", () => {
    const listed = visibleReceivables([
      { id: "1", status: "PENDING" },
      { id: "2", status: "CANCELLED" },
      { id: "3", status: "PAID" },
    ])
    assert.deepEqual(listed, [
      { id: "1", status: "PENDING" },
      { id: "3", status: "PAID" },
    ])
  })
})

describe("receivablePending", () => {
  it("subtracts what was collected", () => {
    assert.equal(
      receivablePending({ amount: "8500", paidAmount: "3000" }),
      5500
    )
  })

  it("treats a missing collected amount as zero", () => {
    assert.equal(receivablePending({ amount: "8500", paidAmount: "" }), 8500)
  })

  it("returns zero when the amount is unreadable", () => {
    assert.equal(receivablePending({ amount: "", paidAmount: "10" }), 0)
  })
})

describe("monthlySavingsSuggestion", () => {
  const now = new Date(2026, 9, 11)

  it("spreads the remaining amount across the months left", () => {
    assert.deepEqual(
      monthlySavingsSuggestion({
        targetAmount: "120000",
        currentAmount: "45000",
        targetDate: "2027-06-01",
        now,
      }),
      { monthlyAmount: 9375, months: 8, coveredPct: 37.5 }
    )
  })

  it("returns null without a target date", () => {
    assert.equal(
      monthlySavingsSuggestion({
        targetAmount: "120000",
        currentAmount: "45000",
        targetDate: null,
        now,
      }),
      null
    )
  })

  it("returns null when the goal is already covered", () => {
    assert.equal(
      monthlySavingsSuggestion({
        targetAmount: "1000",
        currentAmount: "1000",
        targetDate: "2027-06-01",
        now,
      }),
      null
    )
  })

  it("returns null when the target date has passed", () => {
    assert.equal(
      monthlySavingsSuggestion({
        targetAmount: "1000",
        currentAmount: "0",
        targetDate: "2026-01-01",
        now,
      }),
      null
    )
  })

  it("returns null when the target date cannot be read", () => {
    assert.equal(
      monthlySavingsSuggestion({
        targetAmount: "120000",
        currentAmount: "45000",
        targetDate: "2026-99-99",
        now,
      }),
      null
    )
  })

  it("returns null without a target amount", () => {
    assert.equal(
      monthlySavingsSuggestion({
        targetAmount: null,
        currentAmount: "0",
        targetDate: "2027-06-01",
        now,
      }),
      null
    )
  })
})
