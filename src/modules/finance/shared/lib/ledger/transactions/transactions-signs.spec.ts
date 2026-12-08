import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { FinanceTransaction } from "../../../types/entities.types.ts"
import {
  movementSideMoney,
  movementSign,
  movementTouchesInstrument,
  transferSignFromInstrument,
} from "./transactions-signs.ts"

const OPERATION_LEG_SOURCE = "SOURCE"
const OPERATION_LEG_DESTINATION = "DESTINATION"

function tx(overrides: Partial<FinanceTransaction> = {}): FinanceTransaction {
  return {
    id: "tx-1",
    type: "DEBIT",
    status: "CONFIRMED",
    amount: "100.00",
    currency: "DOP",
    ledgerAmount: "-100.00",
    ledgerCurrency: "DOP",
    amountBaseCurrency: "100.00",
    exchangeRate: null,
    transactionDate: "2026-12-01",
    accountId: "acc-a",
    accountName: "Cuenta",
    cardId: null,
    cardName: null,
    categoryId: null,
    merchant: null,
    notes: null,
    source: "MANUAL",
    description: null,
    transferToAccountId: null,
    transferToAccountName: null,
    transferToCardId: null,
    transferToCardName: null,
    transferGroupId: null,
    ...overrides,
  }
}

describe("movementSign", () => {
  it("signs an adjustment by its ledger amount", () => {
    assert.equal(
      movementSign(tx({ type: "ADJUSTMENT", ledgerAmount: "-15.00" })),
      "−"
    )
    assert.equal(
      movementSign(tx({ type: "ADJUSTMENT", ledgerAmount: "15.00" })),
      "+"
    )
  })
})

describe("movementSideMoney", () => {
  it("keeps the source when the transfer has no destination currency", () => {
    const transfer = tx({
      type: "TRANSFER",
      transferToAmount: "5800.00",
      transferToCurrency: null,
      transferToAccountId: "acc-b",
    })

    assert.deepEqual(movementSideMoney(transfer, { accountId: "acc-b" }), {
      amount: "100.00",
      currency: "DOP",
    })
  })
})

describe("movementTouchesInstrument", () => {
  it("touches the card that receives the transfer", () => {
    const transfer = tx({
      type: "TRANSFER",
      transferToCardId: "card-b",
    })

    assert.equal(
      movementTouchesInstrument(transfer, { cardId: "card-b" }),
      true
    )
  })

  it("does not touch another account when there are no legs", () => {
    const transfer = tx({ type: "TRANSFER" })

    assert.equal(
      movementTouchesInstrument(transfer, { accountId: "acc-z" }),
      false
    )
  })

  it("does not touch an instrument with neither account nor card", () => {
    const transfer = tx({
      type: "TRANSFER",
      legs: [
        {
          legRole: OPERATION_LEG_SOURCE,
          accountId: "acc-a",
          cardId: null,
          amount: "100.00",
          currency: "DOP",
          status: "CONFIRMED",
        },
      ],
    })

    assert.equal(movementTouchesInstrument(transfer, {}), false)
  })
})

describe("transferSignFromInstrument", () => {
  it("reads the sign from a card on either side", () => {
    const transfer = tx({
      type: "TRANSFER",
      accountId: null,
      cardId: "card-a",
      transferToCardId: "card-b",
    })

    assert.equal(
      transferSignFromInstrument(transfer, { cardId: "card-a" }),
      "−"
    )
    assert.equal(
      transferSignFromInstrument(transfer, { cardId: "card-b" }),
      "+"
    )
    assert.equal(
      transferSignFromInstrument(transfer, { cardId: "card-c" }),
      null
    )
  })

  it("still uses the legacy legs when they name the destination", () => {
    const transfer = tx({
      type: "TRANSFER",
      legs: [
        {
          legRole: OPERATION_LEG_DESTINATION,
          accountId: "acc-b",
          cardId: null,
          amount: "100.00",
          currency: "DOP",
          status: "CONFIRMED",
        },
      ],
    })

    assert.equal(
      transferSignFromInstrument(transfer, { accountId: "acc-b" }),
      "+"
    )
  })
})
