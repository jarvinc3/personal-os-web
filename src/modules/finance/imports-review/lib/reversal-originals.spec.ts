import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type {
  FinanceTransaction,
  ImportReviewCandidate,
} from "@/src/modules/finance/shared/types/entities.types"

import { filterReversalOriginals } from "./reversal-originals.ts"

function candidateOf(
  overrides: Partial<ImportReviewCandidate> = {}
): ImportReviewCandidate {
  return {
    amount: 2500,
    currency: "DOP",
    transactionDate: "2026-11-10T14:30:00.000Z",
    suggestedTransactionDate: null,
    merchant: "Supermercado",
    bankReference: null,
    movementClass: "REFUND",
    last4: null,
    accountNumberLast4: null,
    ...overrides,
  }
}

function transactionOf(
  overrides: Partial<FinanceTransaction> = {}
): FinanceTransaction {
  return {
    id: "tx-1",
    type: "DEBIT",
    status: "CONFIRMED",
    editable: "FULL",
    amount: "2500.00",
    currency: "DOP",
    ledgerAmount: "2500.00",
    ledgerCurrency: "DOP",
    amountBaseCurrency: "2500.00",
    exchangeRate: null,
    accountId: "account-1",
    accountName: "Cuenta",
    cardId: null,
    cardName: null,
    categoryId: null,
    merchant: "Supermercado",
    notes: null,
    source: null,
    transactionDate: "2026-11-09T14:30:00.000Z",
    description: null,
    transferGroupId: null,
    transferToAccountId: null,
    transferToAccountName: null,
    transferToCardId: null,
    transferToCardName: null,
    ...overrides,
  }
}

describe("filterReversalOriginals", () => {
  it("deja los gastos confirmados de la misma moneda con monto suficiente", () => {
    const visible = transactionOf()
    const filtered = filterReversalOriginals(
      [
        visible,
        transactionOf({ id: "tx-credit", type: "CREDIT" }),
        transactionOf({ id: "tx-pending", status: "PENDING" }),
        transactionOf({ id: "tx-reversed", status: "REVERSED" }),
        transactionOf({ id: "tx-transfer", transferGroupId: "group-1" }),
        transactionOf({ id: "tx-usd", currency: "USD" }),
        transactionOf({ id: "tx-small", amount: "1000.00" }),
      ],
      candidateOf()
    )

    assert.deepEqual(
      filtered.map((transaction) => transaction.id),
      ["tx-1"]
    )
  })

  it("acepta el monto exacto y deja pasar los importes ilegibles", () => {
    const filtered = filterReversalOriginals(
      [
        transactionOf({ id: "tx-exact", amount: "2500.00" }),
        transactionOf({ id: "tx-big", amount: "3000.00" }),
        transactionOf({ id: "tx-unreadable", amount: "sin monto" }),
      ],
      candidateOf()
    )

    assert.deepEqual(
      filtered.map((transaction) => transaction.id),
      ["tx-exact", "tx-big", "tx-unreadable"]
    )
  })

  it("no filtra por moneda ni monto si el candidato no los trae", () => {
    const filtered = filterReversalOriginals(
      [transactionOf({ id: "tx-usd-small", currency: "USD", amount: "1.00" })],
      candidateOf({ amount: null, currency: null })
    )

    assert.equal(filtered.length, 1)
  })
})
