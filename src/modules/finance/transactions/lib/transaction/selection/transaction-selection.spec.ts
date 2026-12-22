import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { TransactionsSelectionLayer } from "@/src/modules/finance/transactions/components/transactions-list/transactions-selection-layer"
import type { TransactionBulkActions } from "@/src/modules/finance/transactions/hooks/use-transaction-bulk-actions"

import {
  readTransactionSelection,
  selectedTransactions,
  toggleTransactionSelection,
  transactionSelectionUrl,
} from "./transaction-selection.ts"

function searchParamsOf(query: string): URLSearchParams {
  return new URLSearchParams(query)
}

function transaction(id: string): FinanceTransaction {
  return {
    id,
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
  }
}

describe("readTransactionSelection", () => {
  it("reads the mode as off when the param is missing", () => {
    assert.deepEqual(readTransactionSelection(searchParamsOf("")), {
      active: false,
      selectedIds: [],
    })
  })

  it("reads the mode as on as soon as the param exists", () => {
    assert.deepEqual(readTransactionSelection(searchParamsOf("seleccion=")), {
      active: true,
      selectedIds: [],
    })
  })

  it("splits, trims and drops empty ids", () => {
    assert.deepEqual(
      readTransactionSelection(
        searchParamsOf("seleccion=tx-1,%20tx-2%20,,tx-3")
      ),
      { active: true, selectedIds: ["tx-1", "tx-2", "tx-3"] }
    )
  })
})

describe("toggleTransactionSelection", () => {
  it("adds at the end and keeps the rest in order", () => {
    assert.deepEqual(toggleTransactionSelection(["tx-1", "tx-2"], "tx-3"), [
      "tx-1",
      "tx-2",
      "tx-3",
    ])
  })

  it("removes the one that was already selected", () => {
    assert.deepEqual(toggleTransactionSelection(["tx-1", "tx-2"], "tx-1"), [
      "tx-2",
    ])
  })
})

describe("transactionSelectionUrl", () => {
  it("returns null when the selection does not change", () => {
    assert.equal(
      transactionSelectionUrl({
        pathname: "/finance/transactions",
        query: "seleccion=tx-1",
        active: true,
        selectedIds: ["tx-1"],
      }),
      null
    )
  })

  it("writes the ids over the other params", () => {
    assert.equal(
      transactionSelectionUrl({
        pathname: "/finance/transactions",
        query: "mes=2026-12",
        active: true,
        selectedIds: ["tx-1", "tx-2"],
      }),
      "/finance/transactions?mes=2026-12&seleccion=tx-1%2Ctx-2"
    )
  })

  it("keeps the mode alone when nothing is selected", () => {
    assert.equal(
      transactionSelectionUrl({
        pathname: "/finance/transactions",
        query: "mes=2026-12",
        active: true,
        selectedIds: [],
      }),
      "/finance/transactions?mes=2026-12&seleccion="
    )
  })

  it("drops the param when the mode ends", () => {
    assert.equal(
      transactionSelectionUrl({
        pathname: "/finance/transactions",
        query: "seleccion=tx-1",
        active: false,
        selectedIds: ["tx-1"],
      }),
      "/finance/transactions"
    )
  })

  it("keeps the other params when the mode ends", () => {
    assert.equal(
      transactionSelectionUrl({
        pathname: "/finance/transactions",
        query: "mes=2026-12&seleccion=tx-1",
        active: false,
        selectedIds: [],
      }),
      "/finance/transactions?mes=2026-12"
    )
  })
})

describe("selectedTransactions", () => {
  it("keeps the list order and ignores ids that are not loaded", () => {
    assert.deepEqual(
      selectedTransactions(
        [transaction("tx-1"), transaction("tx-2"), transaction("tx-3")],
        ["tx-3", "tx-1", "tx-9"]
      ).map((item) => item.id),
      ["tx-1", "tx-3"]
    )
  })

  it("returns nothing when the selection is empty", () => {
    assert.deepEqual(selectedTransactions([transaction("tx-1")], []), [])
  })
})

describe("TransactionsSelectionLayer", () => {
  it("no pinta la barra flotante de selección: las acciones viven en el tab bar", () => {
    const bulk: TransactionBulkActions = {
      availability: {
        confirm: true,
        unconfirm: true,
        reverse: true,
        delete: true,
      },
      runningAction: null,
      dialogAction: null,
      request: () => {},
      confirmPending: async () => {},
      dismissDialog: () => {},
    }

    const markup = renderToStaticMarkup(
      createElement(TransactionsSelectionLayer, { bulk, count: 2 })
    )

    assert.doesNotMatch(markup, /Acciones de la selección/)
    assert.doesNotMatch(markup, /role="region"/)
    assert.doesNotMatch(markup, /Salir de la selección/)
  })
})
