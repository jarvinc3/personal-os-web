import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  importReviewPrimaryLabel,
  importReviewSuccessMessage,
  resolveImportReviewPlan,
} from "./import-review-actions.ts"

describe("resolveImportReviewPlan", () => {
  it("pide confirmar un pago de tarjeta no confirmado", () => {
    const plan = resolveImportReviewPlan("CARD_PAYMENT_NOT_CONFIRMED")

    assert.equal(plan.primaryAction, "CONFIRM_CARD_PAYMENT")
    assert.deepEqual(plan.destination, { kind: "card-payment" })
    assert.equal(plan.showDate, false)
    assert.equal(plan.proposalsLink, false)
  })

  it("pide la tarjeta o la cuenta de origen según el motivo del pago", () => {
    for (const reason of [
      "CARD_PAYMENT_CARD_NOT_FOUND",
      "CARD_PAYMENT_CARD_NOT_CREDIT",
      "CARD_PAYMENT_CARD_AMBIGUOUS",
    ]) {
      const plan = resolveImportReviewPlan(reason)
      assert.equal(plan.primaryAction, "SET_DESTINATION")
      assert.deepEqual(plan.destination, { kind: "card" })
    }
    for (const reason of [
      "CARD_PAYMENT_SOURCE_ACCOUNT_NOT_FOUND",
      "CARD_PAYMENT_SOURCE_ACCOUNT_AMBIGUOUS",
    ]) {
      const plan = resolveImportReviewPlan(reason)
      assert.equal(plan.primaryAction, "SET_DESTINATION")
      assert.deepEqual(plan.destination, { kind: "account" })
    }
  })

  it("asigna cuenta o tarjeta y enlaza Propuestas cuando falta destino", () => {
    for (const reason of ["NO_LEDGER_TARGET", "AMBIGUOUS_LEDGER_TARGET"]) {
      const plan = resolveImportReviewPlan(reason)
      assert.equal(plan.primaryAction, "SET_DESTINATION")
      assert.deepEqual(plan.destination, { kind: "ledger" })
      assert.equal(plan.proposalsLink, true)
    }
  })

  it("asigna una cuenta para los motivos de cuenta de transferencia", () => {
    const plan = resolveImportReviewPlan("TRANSFER_ACCOUNT_AMBIGUOUS")

    assert.equal(plan.primaryAction, "SET_DESTINATION")
    assert.deepEqual(plan.destination, { kind: "account" })
    assert.equal(plan.proposalsLink, true)
  })

  it("fija la fecha cuando el motivo es de fecha", () => {
    for (const reason of [
      "TRANSACTION_DATE_MISSING",
      "TRANSACTION_DATE_SUGGESTED",
    ]) {
      const plan = resolveImportReviewPlan(reason)
      assert.equal(plan.primaryAction, "SET_DATE")
      assert.equal(plan.showDate, true)
      assert.deepEqual(plan.destination, { kind: "none" })
    }
  })

  it("vincula el original para cualquier motivo de reverso", () => {
    for (const reason of [
      "REVERSAL_ORIGINAL_AMBIGUOUS",
      "REVERSAL_TARGET_NOT_SUPPORTED",
    ]) {
      const plan = resolveImportReviewPlan(reason)
      assert.equal(plan.primaryAction, "LINK_REVERSAL")
      assert.deepEqual(plan.destination, { kind: "none" })
      assert.equal(plan.showOriginal, true)
    }
  })

  it("solo deja descartar en un motivo desconocido o ausente", () => {
    for (const reason of ["ALGO_NUEVO", null]) {
      const plan = resolveImportReviewPlan(reason)
      assert.equal(plan.primaryAction, null)
      assert.deepEqual(plan.destination, { kind: "none" })
      assert.equal(plan.showDate, false)
      assert.equal(plan.showOriginal, false)
      assert.equal(plan.proposalsLink, false)
    }
  })
})

describe("importReviewPrimaryLabel", () => {
  it("nombra cada acción principal", () => {
    assert.equal(
      importReviewPrimaryLabel(
        resolveImportReviewPlan("CARD_PAYMENT_NOT_CONFIRMED")
      ),
      "Confirmar pago"
    )
    assert.equal(
      importReviewPrimaryLabel(
        resolveImportReviewPlan("CARD_PAYMENT_CARD_NOT_FOUND")
      ),
      "Asignar tarjeta"
    )
    assert.equal(
      importReviewPrimaryLabel(
        resolveImportReviewPlan("CARD_PAYMENT_SOURCE_ACCOUNT_NOT_FOUND")
      ),
      "Asignar cuenta"
    )
    assert.equal(
      importReviewPrimaryLabel(resolveImportReviewPlan("NO_LEDGER_TARGET")),
      "Asignar destino"
    )
    assert.equal(
      importReviewPrimaryLabel(
        resolveImportReviewPlan("TRANSACTION_DATE_MISSING")
      ),
      "Guardar fecha"
    )
    assert.equal(
      importReviewPrimaryLabel(
        resolveImportReviewPlan("REVERSAL_ORIGINAL_NOT_FOUND")
      ),
      "Vincular original"
    )
    assert.equal(
      importReviewPrimaryLabel(resolveImportReviewPlan("OTRO")),
      null
    )
  })
})

describe("importReviewSuccessMessage", () => {
  it("avisa del resultado según la acción", () => {
    assert.equal(importReviewSuccessMessage("DISCARD"), "Import descartado")
    assert.equal(
      importReviewSuccessMessage("CONFIRM_CARD_PAYMENT"),
      "Pago de tarjeta confirmado"
    )
    assert.equal(importReviewSuccessMessage("SET_DATE"), "Fecha actualizada")
    assert.equal(
      importReviewSuccessMessage("SET_DESTINATION"),
      "Destino actualizado"
    )
    assert.equal(
      importReviewSuccessMessage("LINK_REVERSAL"),
      "Reverso vinculado"
    )
  })
})
