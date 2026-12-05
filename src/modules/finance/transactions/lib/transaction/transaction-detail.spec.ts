import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"

import {
  canConfirmTransaction,
  canUnlockConfirmedTransaction,
  transactionDetailActions,
  transactionTypeLabel,
} from "./transaction-detail.ts"

function transaction(
  overrides: Partial<FinanceTransaction>
): FinanceTransaction {
  return {
    id: "tx-1",
    type: "DEBIT",
    status: "CONFIRMED",
    editable: "METADATA",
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

describe("transactionTypeLabel", () => {
  it("translates known types and keeps unknown ones", () => {
    assert.equal(transactionTypeLabel("TRANSFER"), "Transferencia")
    assert.equal(transactionTypeLabel("SOMETHING"), "SOMETHING")
  })
})

describe("transaction detail actions", () => {
  it("only confirms a pending movement", () => {
    assert.equal(
      canConfirmTransaction(transaction({ status: "PENDING" })),
      true
    )
    assert.equal(
      canConfirmTransaction(transaction({ status: "CONFIRMED" })),
      false
    )
  })

  it("unlocks a confirmed movement but not a pending one", () => {
    assert.equal(
      canUnlockConfirmedTransaction(transaction({ status: "CONFIRMED" })),
      true
    )
    assert.equal(
      canUnlockConfirmedTransaction(
        transaction({ status: "PENDING", editable: "FULL" })
      ),
      false
    )
  })

  it("offers Confirmar in the menu of a pending movement", () => {
    assert.deepEqual(
      transactionDetailActions(
        transaction({ status: "PENDING", editable: "FULL" })
      ),
      ["edit", "confirm", "delete"]
    )
  })

  it("drops Confirmar once the movement is confirmed", () => {
    assert.deepEqual(transactionDetailActions(transaction({})), [
      "edit",
      "unconfirm",
      "reverse",
      "delete",
    ])
  })

  it("offers Confirmar for a pending transfer and edits it as a transfer", () => {
    assert.deepEqual(
      transactionDetailActions(
        transaction({ type: "TRANSFER", status: "PENDING", editable: "NOTES" })
      ),
      ["edit", "confirm", "delete"]
    )
  })

  it("leaves only Eliminar on a reversed movement", () => {
    assert.deepEqual(
      transactionDetailActions(
        transaction({ status: "REVERSED", editable: "NONE" })
      ),
      ["delete"]
    )
  })
})
