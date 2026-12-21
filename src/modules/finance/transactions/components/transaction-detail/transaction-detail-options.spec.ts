import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { CheckIcon, ClockIcon, Trash2Icon } from "lucide-react"

import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import {
  transactionDetailOptions,
  transactionRowName,
} from "./transaction-detail-options.ts"

function transaction(
  overrides: Partial<FinanceTransaction>
): FinanceTransaction {
  return {
    id: "tx-1",
    type: "DEBIT",
    status: "PENDING",
    editable: "FULL",
    amount: "10",
    currency: "DOP",
    ledgerAmount: "10",
    ledgerCurrency: "DOP",
    amountBaseCurrency: "10",
    exchangeRate: null,
    accountId: "acc-1",
    accountName: "Cuenta",
    cardId: null,
    cardName: null,
    categoryId: null,
    merchant: null,
    notes: null,
    source: "MANUAL",
    transactionDate: "2026-10-20T12:00:00.000Z",
    description: null,
    transferGroupId: null,
    transferToAccountId: null,
    transferToAccountName: null,
    transferToCardId: null,
    transferToCardName: null,
    ...overrides,
  }
}

describe("transactionRowName", () => {
  it("prefiere la descripción, luego el comercio y al final el genérico", () => {
    assert.equal(
      transactionRowName(
        transaction({ description: "Cena", merchant: "Restaurante" })
      ),
      "Cena"
    )
    assert.equal(
      transactionRowName(transaction({ merchant: "Restaurante" })),
      "Restaurante"
    )
    assert.equal(transactionRowName(transaction({})), "Movimiento")
  })
})

describe("transactionDetailOptions", () => {
  it("marca confirmar y eliminar como acciones rápidas de un pendiente", () => {
    const options = transactionDetailOptions(transaction({}))

    assert.deepEqual(
      options.map((option) => option.id),
      ["edit", "confirm", "delete"]
    )
    assert.equal(options[1]?.icon, CheckIcon)
    assert.equal(options[1]?.quickAction, true)
    assert.equal(options[2]?.icon, Trash2Icon)
    assert.equal(options[2]?.quickAction, true)
    assert.equal(options[0]?.quickAction, undefined)
  })

  it("marca marcar como pendiente y eliminar como rápidas de un confirmado", () => {
    const options = transactionDetailOptions(
      transaction({ status: "CONFIRMED", editable: "METADATA" })
    )

    assert.deepEqual(
      options.map((option) => option.id),
      ["edit", "unconfirm", "reverse", "delete"]
    )
    const unconfirm = options.find((option) => option.id === "unconfirm")
    assert.equal(unconfirm?.icon, ClockIcon)
    assert.equal(unconfirm?.quickAction, true)
    assert.equal(
      options.find((option) => option.id === "reverse")?.quickAction,
      undefined
    )
    assert.equal(
      options.find((option) => option.id === "delete")?.quickAction,
      true
    )
  })

  it("nombra la edición como transferencia cuando corresponde", () => {
    const options = transactionDetailOptions(
      transaction({ type: "TRANSFER", status: "PENDING", editable: "NOTES" })
    )

    assert.equal(options[0]?.title, "Editar transferencia")
    assert.deepEqual(
      options.map((option) => option.id),
      ["edit", "confirm", "delete"]
    )
  })

  it("oculta Editar en un pago de tarjeta", () => {
    const options = transactionDetailOptions(
      transaction({
        type: "CARD_PAYMENT",
        status: "PENDING",
        editable: "FULL",
        transferGroupId: "tg-card",
      })
    )

    assert.deepEqual(
      options.map((option) => option.id),
      ["confirm", "delete"]
    )
  })
})
