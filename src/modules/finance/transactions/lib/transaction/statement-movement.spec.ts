import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type {
  FinanceCardStatementMovement,
  FinanceStatementImportExtra,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  fromStatementImportExtra,
  fromStatementLine,
} from "./statement-movement.ts"

const line: FinanceCardStatementMovement = {
  id: "stmt-1",
  type: "DEBIT",
  status: "CONFIRMED",
  amount: "1200.00",
  currency: "USD",
  ledgerAmount: "72000.00",
  ledgerCurrency: "DOP",
  transactionDate: "2026-10-20T15:30:00.000Z",
  merchant: "Comercio Ejemplo",
  description: "Compra con tarjeta",
  transferGroupId: null,
}

const extra: FinanceStatementImportExtra = {
  id: "extra-1",
  date: "2026-10-21T09:00:00.000Z",
  description: "Cargo de la app",
  merchant: "Comercio Extra",
  amount: "450.00",
  currency: "DOP",
  type: "CREDIT",
}

describe("fromStatementLine", () => {
  it("shows the ledger amount and the type of the line", () => {
    const row = fromStatementLine(line)

    assert.equal(row.title, "Comercio Ejemplo")
    assert.equal(row.date, "2026-10-20T15:30:00.000Z")
    assert.equal(row.amount, "72000.00")
    assert.equal(row.currency, "DOP")
    assert.equal(row.type, "DEBIT")
  })

  it("falls back to the movement amount when the ledger fields are empty", () => {
    const row = fromStatementLine({
      ...line,
      ledgerAmount: "",
      ledgerCurrency: "",
    })

    assert.equal(row.amount, "1200.00")
    assert.equal(row.currency, "USD")
  })

  it("falls back to the movement amount when the ledger fields are absent", () => {
    const row = fromStatementLine({
      ...line,
      ledgerAmount: undefined as unknown as string,
      ledgerCurrency: undefined as unknown as string,
    })

    assert.equal(row.amount, "1200.00")
    assert.equal(row.currency, "USD")
  })

  it("falls back to the movement amount when the ledger currency is missing", () => {
    const row = fromStatementLine({ ...line, ledgerCurrency: "" })

    assert.equal(row.amount, "1200.00")
    assert.equal(row.currency, "USD")
  })

  it("leaves the amount empty when neither source is readable", () => {
    const row = fromStatementLine({
      ...line,
      amount: "",
      currency: "",
      ledgerAmount: "",
      ledgerCurrency: "",
    })

    assert.equal(row.amount, null)
  })

  it("uses the description when the line has no merchant", () => {
    const row = fromStatementLine({ ...line, merchant: null })

    assert.equal(row.title, "Compra con tarjeta")
  })

  it("falls back to Movimiento without merchant or description", () => {
    const row = fromStatementLine({
      ...line,
      merchant: null,
      description: null,
    })

    assert.equal(row.title, "Movimiento")
  })

  it("keeps the card payment type in a statement line", () => {
    const row = fromStatementLine({ ...line, type: "CARD_PAYMENT" })

    assert.equal(row.type, "CARD_PAYMENT")
  })

  it("fails on a type the movement row does not know", () => {
    assert.throws(() => fromStatementLine({ ...line, type: "FEE" }))
  })
})

describe("fromStatementImportExtra", () => {
  it("shows the amount and the type of the extra", () => {
    const row = fromStatementImportExtra(extra)

    assert.equal(row.title, "Comercio Extra")
    assert.equal(row.date, "2026-10-21T09:00:00.000Z")
    assert.equal(row.amount, "450.00")
    assert.equal(row.currency, "DOP")
    assert.equal(row.type, "CREDIT")
  })

  it("uses the description when the extra has no merchant", () => {
    const row = fromStatementImportExtra({ ...extra, merchant: null })

    assert.equal(row.title, "Cargo de la app")
  })

  it("keeps the card payment type instead of reading it as a transfer", () => {
    const row = fromStatementImportExtra({ ...extra, type: "CARD_PAYMENT" })

    assert.equal(row.type, "CARD_PAYMENT")
  })

  it("fails on a type the movement row does not know", () => {
    assert.throws(() => fromStatementImportExtra({ ...extra, type: "FEE" }))
  })
})
