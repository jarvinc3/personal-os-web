import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"
import { toReceivableFormValues } from "./receivable-form-values.ts"

describe("toReceivableFormValues", () => {
  it("starts an empty cobro in the default currency and pending status", () => {
    const values = toReceivableFormValues(null, "USD")

    assert.equal(values.debtorName, "")
    assert.equal(values.amount, "")
    assert.equal(values.paidAmount, "")
    assert.equal(values.status, "PENDING")
    assert.equal(values.currency, "USD")
    assert.equal(values.dueDate, "")
  })

  it("reads the cobro, its amounts and its due date", () => {
    const values = toReceivableFormValues(
      {
        debtorName: "Ana",
        description: "Préstamo",
        amount: "1500.00",
        paidAmount: "500.00",
        status: "PARTIAL",
        currency: "DOP",
        dueDate: "2026-03-15T00:00:00.000Z",
      } as FinanceReceivable,
      "USD"
    )

    assert.equal(values.debtorName, "Ana")
    assert.equal(values.description, "Préstamo")
    assert.equal(values.amount, "1500.00")
    assert.equal(values.paidAmount, "500.00")
    assert.equal(values.status, "PARTIAL")
    assert.equal(values.currency, "DOP")
    assert.equal(values.dueDate, "2026-03-15")
  })

  it("keeps the currency of the cobro over the default one", () => {
    const values = toReceivableFormValues(
      { currency: "EUR" } as FinanceReceivable,
      "DOP"
    )

    assert.equal(values.currency, "EUR")
  })
})
