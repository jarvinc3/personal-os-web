import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { resolveImportReviewPlan } from "./import-review-actions.ts"
import {
  buildImportReviewPlanBody,
  buildImportReviewResolveBody,
} from "./import-review-resolve-body.ts"

const EMPTY_SELECTION = {
  date: "",
  destination: "",
  card: "",
  account: "",
  originalTransactionId: "",
}

describe("buildImportReviewResolveBody", () => {
  it("exige la fecha para SET_DATE", () => {
    const missing = buildImportReviewResolveBody({
      action: "SET_DATE",
      transactionDate: "  ",
    })
    const valid = buildImportReviewResolveBody({
      action: "SET_DATE",
      transactionDate: " 2026-11-10T04:00:00.000Z ",
    })

    assert.equal(missing.ok, false)
    assert.equal(valid.ok, true)
    if (valid.ok) {
      assert.deepEqual(valid.body, {
        action: "SET_DATE",
        transactionDate: "2026-11-10T04:00:00.000Z",
      })
    }
  })

  it("arma SET_DESTINATION con cuenta o tarjeta y exige un destino", () => {
    const account = buildImportReviewResolveBody({
      action: "SET_DESTINATION",
      destination: "account:account-1",
    })
    const card = buildImportReviewResolveBody({
      action: "SET_DESTINATION",
      destination: "card:card-1",
    })
    const empty = buildImportReviewResolveBody({
      action: "SET_DESTINATION",
      destination: "",
    })

    assert.equal(empty.ok, false)
    assert.equal(account.ok, true)
    if (account.ok) {
      assert.deepEqual(account.body, {
        action: "SET_DESTINATION",
        accountId: "account-1",
      })
    }
    assert.equal(card.ok, true)
    if (card.ok) {
      assert.deepEqual(card.body, {
        action: "SET_DESTINATION",
        cardId: "card-1",
      })
    }
  })

  it("exige el movimiento original para LINK_REVERSAL", () => {
    const withoutOriginal = buildImportReviewResolveBody({
      action: "LINK_REVERSAL",
    })
    const withOriginal = buildImportReviewResolveBody({
      action: "LINK_REVERSAL",
      originalTransactionId: " tx-original ",
    })

    assert.equal(withoutOriginal.ok, false)
    assert.equal(withOriginal.ok, true)
    if (withOriginal.ok) {
      assert.deepEqual(withOriginal.body, {
        action: "LINK_REVERSAL",
        originalTransactionId: "tx-original",
      })
    }
  })

  it("arma CONFIRM_CARD_PAYMENT con tarjeta y cuenta opcionales", () => {
    const minimal = buildImportReviewResolveBody({
      action: "CONFIRM_CARD_PAYMENT",
    })
    const withTargets = buildImportReviewResolveBody({
      action: "CONFIRM_CARD_PAYMENT",
      cardId: "card-1",
      accountId: "account-1",
    })

    assert.equal(minimal.ok, true)
    if (minimal.ok) {
      assert.deepEqual(minimal.body, { action: "CONFIRM_CARD_PAYMENT" })
    }
    assert.equal(withTargets.ok, true)
    if (withTargets.ok) {
      assert.deepEqual(withTargets.body, {
        action: "CONFIRM_CARD_PAYMENT",
        cardId: "card-1",
        accountId: "account-1",
      })
    }
  })

  it("exige un motivo no vacío y de hasta 500 caracteres para DISCARD", () => {
    const empty = buildImportReviewResolveBody({
      action: "DISCARD",
      reason: "   ",
    })
    const tooLong = buildImportReviewResolveBody({
      action: "DISCARD",
      reason: "x".repeat(501),
    })
    const valid = buildImportReviewResolveBody({
      action: "DISCARD",
      reason: "  El movimiento ya está registrado a mano ",
    })

    assert.equal(empty.ok, false)
    assert.equal(tooLong.ok, false)
    assert.equal(valid.ok, true)
    if (valid.ok) {
      assert.deepEqual(valid.body, {
        action: "DISCARD",
        reason: "El movimiento ya está registrado a mano",
      })
    }
  })
})

describe("buildImportReviewPlanBody", () => {
  it("manda la fecha como instante en la zona del perfil", () => {
    const payload = buildImportReviewPlanBody(
      resolveImportReviewPlan("TRANSACTION_DATE_MISSING"),
      { ...EMPTY_SELECTION, date: "2026-11-10" },
      "America/Santo_Domingo"
    )

    assert.ok(payload)
    assert.equal(payload.ok, true)
    if (payload.ok) {
      assert.deepEqual(payload.body, {
        action: "SET_DATE",
        transactionDate: "2026-11-10T04:00:00.000Z",
      })
    }
  })

  it("asigna el destino elegido para un motivo de destino", () => {
    const payload = buildImportReviewPlanBody(
      resolveImportReviewPlan("NO_LEDGER_TARGET"),
      { ...EMPTY_SELECTION, destination: "card:card-1" },
      "America/Santo_Domingo"
    )

    assert.ok(payload)
    assert.equal(payload.ok, true)
    if (payload.ok) {
      assert.deepEqual(payload.body, {
        action: "SET_DESTINATION",
        cardId: "card-1",
      })
    }
  })

  it("toma la tarjeta o la cuenta según el motivo del pago", () => {
    const cardPayload = buildImportReviewPlanBody(
      resolveImportReviewPlan("CARD_PAYMENT_CARD_NOT_FOUND"),
      { ...EMPTY_SELECTION, card: "card:card-1" },
      "America/Santo_Domingo"
    )
    const accountPayload = buildImportReviewPlanBody(
      resolveImportReviewPlan("CARD_PAYMENT_SOURCE_ACCOUNT_NOT_FOUND"),
      { ...EMPTY_SELECTION, account: "account:account-1" },
      "America/Santo_Domingo"
    )

    assert.ok(cardPayload)
    assert.equal(cardPayload.ok, true)
    if (cardPayload.ok) {
      assert.deepEqual(cardPayload.body, {
        action: "SET_DESTINATION",
        cardId: "card-1",
      })
    }
    assert.ok(accountPayload)
    assert.equal(accountPayload.ok, true)
    if (accountPayload.ok) {
      assert.deepEqual(accountPayload.body, {
        action: "SET_DESTINATION",
        accountId: "account-1",
      })
    }
  })

  it("confirma pago con la tarjeta y la cuenta de origen elegidas", () => {
    const payload = buildImportReviewPlanBody(
      resolveImportReviewPlan("CARD_PAYMENT_NOT_CONFIRMED"),
      {
        ...EMPTY_SELECTION,
        card: "card:card-1",
        account: "account:account-1",
      },
      "America/Santo_Domingo"
    )

    assert.ok(payload)
    assert.equal(payload.ok, true)
    if (payload.ok) {
      assert.deepEqual(payload.body, {
        action: "CONFIRM_CARD_PAYMENT",
        cardId: "card-1",
        accountId: "account-1",
      })
    }
  })

  it("no arma LINK_REVERSAL sin movimiento original elegido", () => {
    const payload = buildImportReviewPlanBody(
      resolveImportReviewPlan("REVERSAL_ORIGINAL_AMBIGUOUS"),
      EMPTY_SELECTION,
      "America/Santo_Domingo"
    )

    assert.ok(payload)
    assert.equal(payload.ok, false)
  })

  it("vincula el reverso con el movimiento original elegido", () => {
    const payload = buildImportReviewPlanBody(
      resolveImportReviewPlan("REVERSAL_ORIGINAL_AMBIGUOUS"),
      { ...EMPTY_SELECTION, originalTransactionId: "tx-original" },
      "America/Santo_Domingo"
    )

    assert.ok(payload)
    assert.equal(payload.ok, true)
    if (payload.ok) {
      assert.deepEqual(payload.body, {
        action: "LINK_REVERSAL",
        originalTransactionId: "tx-original",
      })
    }
  })

  it("no arma body cuando el motivo no tiene acción principal", () => {
    const payload = buildImportReviewPlanBody(
      resolveImportReviewPlan("OTRO_MOTIVO"),
      EMPTY_SELECTION,
      "America/Santo_Domingo"
    )

    assert.equal(payload, null)
  })
})
