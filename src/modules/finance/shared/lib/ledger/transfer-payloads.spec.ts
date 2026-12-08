import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildCreateTransferBody } from "./transfer-payloads.ts"

const baseTransfer = {
  fromAccountId: "acc-1",
  toAccountId: "acc-2",
  amount: "100.50",
  transactionDate: "2026-12-01",
}

describe("buildCreateTransferBody", () => {
  it("arma la transferencia a una cuenta con todos los detalles", () => {
    const payload = buildCreateTransferBody({
      ...baseTransfer,
      currency: "dop",
      description: "Cena",
      notes: "Con amigos",
      status: "PENDING",
      rail: "ACH",
      destinationPending: true,
      exchangeRate: "58.5",
      receivedAmount: "5800",
      feeAmount: "2",
    })

    assert.equal(payload.ok, true)
    if (!payload.ok) {
      return
    }
    assert.deepEqual(payload.body, {
      amount: 100.5,
      transactionDate: "2026-12-01",
      fromAccountId: "acc-1",
      toAccountId: "acc-2",
      currency: "DOP",
      description: "Cena",
      notes: "Con amigos",
      status: "PENDING",
      rail: "ACH",
      destinationPending: true,
      exchangeRate: 58.5,
      receivedAmount: 5800,
      fee: { amount: 2 },
    })
  })

  it("arma la transferencia a una tarjeta", () => {
    const payload = buildCreateTransferBody({
      ...baseTransfer,
      toAccountId: undefined,
      toCardId: "card-1",
    })

    assert.equal(payload.ok, true)
    if (!payload.ok) {
      return
    }
    assert.equal(payload.body.toCardId, "card-1")
    assert.equal("toAccountId" in payload.body, false)
  })

  it("rechaza dos destinos o ninguno", () => {
    const both = buildCreateTransferBody({
      ...baseTransfer,
      toCardId: "card-1",
    })
    const none = buildCreateTransferBody({
      ...baseTransfer,
      toAccountId: undefined,
    })

    assert.equal(both.ok, false)
    assert.equal(none.ok, false)
  })

  it("rechaza mover dinero a la misma cuenta", () => {
    const payload = buildCreateTransferBody({
      ...baseTransfer,
      toAccountId: "acc-1",
    })

    assert.equal(payload.ok, false)
  })

  it("pide la cuenta de origen", () => {
    const payload = buildCreateTransferBody({
      ...baseTransfer,
      fromAccountId: undefined,
    })

    assert.equal(payload.ok, false)
  })

  it("rechaza un monto que no se puede leer", () => {
    const payload = buildCreateTransferBody({
      ...baseTransfer,
      amount: "mucho",
    })

    assert.equal(payload.ok, false)
  })

  it("pide la fecha", () => {
    const payload = buildCreateTransferBody({
      ...baseTransfer,
      transactionDate: "",
    })

    assert.equal(payload.ok, false)
  })

  it("rechaza una tasa, un recibido o una comisión inválidos", () => {
    assert.equal(
      buildCreateTransferBody({
        ...baseTransfer,
        exchangeRate: "abc",
      }).ok,
      false
    )
    assert.equal(
      buildCreateTransferBody({
        ...baseTransfer,
        receivedAmount: "abc",
      }).ok,
      false
    )
    assert.equal(
      buildCreateTransferBody({
        ...baseTransfer,
        feeAmount: "abc",
      }).ok,
      false
    )
  })
})
