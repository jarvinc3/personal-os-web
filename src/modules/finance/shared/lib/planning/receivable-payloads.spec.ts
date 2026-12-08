import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  buildReceivableBody,
  buildReceivablePaymentBody,
} from "./receivable-payloads.ts"

const receivable = { debtorName: "Ana", amount: "500" }

describe("buildReceivableBody", () => {
  it("builds the smallest receivable", () => {
    assert.deepEqual(buildReceivableBody(receivable), {
      ok: true,
      body: { debtorName: "Ana", amount: 500 },
    })
  })

  it("rejects a receivable without a debtor", () => {
    assert.deepEqual(buildReceivableBody({ ...receivable, debtorName: " " }), {
      ok: false,
      error: "Deudor obligatorio",
    })
  })

  it("rejects an amount that cannot be read or is negative", () => {
    assert.deepEqual(buildReceivableBody({ ...receivable, amount: "algo" }), {
      ok: false,
      error: "Monto inválido",
    })
    assert.deepEqual(buildReceivableBody({ ...receivable, amount: "-5" }), {
      ok: false,
      error: "El monto debe ser mayor o igual a 0",
    })
  })

  it("rejects a status the API does not know", () => {
    assert.deepEqual(buildReceivableBody({ ...receivable, status: "DUDOSO" }), {
      ok: false,
      error: "Estado inválido",
    })
  })

  it("keeps the status when it is one of the four known ones", () => {
    const built = buildReceivableBody({ ...receivable, status: "PARTIAL" })
    assert.equal(built.ok, true)
    if (!built.ok) {
      return
    }
    assert.equal(built.body.status, "PARTIAL")
  })

  it("rejects a collected amount that cannot be read", () => {
    assert.deepEqual(
      buildReceivableBody({ ...receivable, paidAmount: "mucho" }),
      { ok: false, error: "Cobrado inválido" }
    )
  })

  it("rejects a collected amount bigger than the debt", () => {
    assert.deepEqual(
      buildReceivableBody({ ...receivable, paidAmount: "501" }),
      { ok: false, error: "paidAmount cannot exceed amount" }
    )
  })

  it("sends the collected amount when it fits the debt", () => {
    const built = buildReceivableBody({ ...receivable, paidAmount: "200" })
    assert.equal(built.ok, true)
    if (!built.ok) {
      return
    }
    assert.equal(built.body.paidAmount, 200)
  })

  it("never sends the collected amount on update", () => {
    const built = buildReceivableBody(
      { ...receivable, paidAmount: "200" },
      { isUpdate: true }
    )
    assert.equal(built.ok, true)
    if (!built.ok) {
      return
    }
    assert.equal("paidAmount" in built.body, false)
  })

  it("normalizes the description, the currency and the due date", () => {
    const built = buildReceivableBody({
      ...receivable,
      description: " Préstamo ",
      currency: "usd",
      dueDate: "2026-06-30",
    })
    assert.equal(built.ok, true)
    if (!built.ok) {
      return
    }
    assert.equal(built.body.description, "Préstamo")
    assert.equal(built.body.currency, "USD")
    assert.equal(built.body.dueDate, "2026-06-30")
  })

  it("rejects a due date that is not an ISO day", () => {
    assert.deepEqual(
      buildReceivableBody({ ...receivable, dueDate: "30/06/2026" }),
      { ok: false, error: "Fecha inválida" }
    )
  })
})

describe("buildReceivablePaymentBody", () => {
  const payment = { amount: "100", accountId: "acc-1" }

  it("builds the smallest payment", () => {
    assert.deepEqual(buildReceivablePaymentBody(payment), {
      ok: true,
      body: { amount: 100, accountId: "acc-1" },
    })
  })

  it("rejects an amount that cannot be read or is not positive", () => {
    assert.deepEqual(
      buildReceivablePaymentBody({ ...payment, amount: "algo" }),
      { ok: false, error: "Cobro inválido" }
    )
    assert.deepEqual(buildReceivablePaymentBody({ ...payment, amount: "0" }), {
      ok: false,
      error: "El cobro debe ser mayor que 0",
    })
  })

  it("requires the account that receives the money", () => {
    assert.deepEqual(
      buildReceivablePaymentBody({ ...payment, accountId: "  " }),
      { ok: false, error: "Cuenta obligatoria" }
    )
  })

  it("rejects a payment date that is not an ISO day", () => {
    assert.deepEqual(
      buildReceivablePaymentBody({ ...payment, paidAt: "ayer" }),
      { ok: false, error: "Fecha inválida" }
    )
  })

  it("keeps the date, the note and the excess handling", () => {
    const built = buildReceivablePaymentBody({
      ...payment,
      paidAt: "2026-06-01",
      notes: " Pago parcial ",
      excessHandling: "CREDIT_BALANCE",
      targetReceivableId: "rec-2",
    })
    assert.deepEqual(built, {
      ok: true,
      body: {
        amount: 100,
        accountId: "acc-1",
        paidAt: "2026-06-01",
        notes: "Pago parcial",
        excessHandling: "CREDIT_BALANCE",
        targetReceivableId: "rec-2",
      },
    })
  })
})
