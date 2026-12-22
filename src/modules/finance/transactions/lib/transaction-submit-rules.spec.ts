import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  canSubmitTransaction,
  resolveCategoryType,
  transactionCta,
} from "./transaction-submit-rules.ts"

describe("transactionCta", () => {
  it("keeps Guardar when editing", () => {
    assert.equal(transactionCta({ isEdit: true, type: "DEBIT" }), "Guardar")
  })

  it("asks to register an income or an expense", () => {
    assert.equal(
      transactionCta({ isEdit: false, type: "CREDIT" }),
      "Registrar ingreso"
    )
    assert.equal(
      transactionCta({ isEdit: false, type: "DEBIT" }),
      "Registrar gasto"
    )
  })
})

describe("canSubmitTransaction", () => {
  const base = {
    isSubmitting: false,
    formIsValid: true,
    isEdit: false,
    targetsReady: true,
    hasTargets: true,
  }

  it("allows a valid new movement with targets", () => {
    assert.equal(canSubmitTransaction(base), true)
  })

  it("blocks while saving or with an invalid form", () => {
    assert.equal(canSubmitTransaction({ ...base, isSubmitting: true }), false)
    assert.equal(canSubmitTransaction({ ...base, formIsValid: false }), false)
  })

  it("blocks a new movement until the targets exist", () => {
    assert.equal(canSubmitTransaction({ ...base, targetsReady: false }), false)
    assert.equal(canSubmitTransaction({ ...base, hasTargets: false }), false)
  })

  it("does not need targets to edit", () => {
    assert.equal(
      canSubmitTransaction({
        ...base,
        isEdit: true,
        targetsReady: false,
        hasTargets: false,
      }),
      true
    )
  })

  it("blocks saving when the planning link is no longer compatible", () => {
    assert.equal(canSubmitTransaction({ ...base, planningValid: false }), false)
  })
})

describe("resolveCategoryType", () => {
  it("maps the movement type to its category type", () => {
    assert.equal(resolveCategoryType("DEBIT"), "EXPENSE")
    assert.equal(resolveCategoryType("CREDIT"), "INCOME")
  })
})

describe("tipo sin categoria", () => {
  it("una transferencia no resuelve categoria y avisa", () => {
    assert.throws(() => resolveCategoryType("TRANSFER"), /sin categoría/)
  })
})
