import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  reconciliationTargetForCurrency,
  type ReconciliationSheetTarget,
} from "./reconciliation-target.ts"

const TARGET: ReconciliationSheetTarget = {
  kind: "card",
  id: "card-1",
  currency: "USD",
  name: "Visa Premia",
  balance: "251.09",
}

const BALANCES = [
  { currency: "USD", balance: "251.09" },
  { currency: "DOP", balance: "5100.00" },
]

describe("reconciliationTargetForCurrency", () => {
  it("uses the requested currency balance when the card has several", () => {
    assert.deepEqual(
      reconciliationTargetForCurrency({
        target: TARGET,
        balances: BALANCES,
        currency: "DOP",
      }),
      { ...TARGET, currency: "DOP", balance: "5100.00" }
    )
  })

  it("keeps the provided target without a requested currency", () => {
    assert.deepEqual(
      reconciliationTargetForCurrency({
        target: TARGET,
        balances: BALANCES,
        currency: null,
      }),
      TARGET
    )
  })

  it("keeps the provided target when the requested currency is not on the card", () => {
    assert.deepEqual(
      reconciliationTargetForCurrency({
        target: TARGET,
        balances: BALANCES,
        currency: "EUR",
      }),
      TARGET
    )
  })

  it("keeps the target for a single-currency card or an account", () => {
    assert.deepEqual(
      reconciliationTargetForCurrency({
        target: TARGET,
        balances: [{ currency: "USD", balance: "251.09" }],
        currency: "USD",
      }),
      TARGET
    )
    const account: ReconciliationSheetTarget = {
      ...TARGET,
      kind: "account",
      name: "Ahorros",
      balance: "1000.00",
    }
    assert.deepEqual(
      reconciliationTargetForCurrency({
        target: account,
        balances: undefined,
        currency: "DOP",
      }),
      account
    )
  })
})
