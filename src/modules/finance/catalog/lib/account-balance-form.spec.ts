import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  accountBalanceAdjustmentKind,
  accountBalanceInvestmentOption,
  accountBalanceSchema,
  accountBalanceSuccessMessage,
} from "./account-balance-form.ts"

describe("accountBalanceSchema", () => {
  it("accepts a balance with digits", () => {
    assert.equal(
      accountBalanceSchema.safeParse({ balance: "125.50" }).success,
      true
    )
  })

  it("accepts the return-or-loss flag as optional", () => {
    const parsed = accountBalanceSchema.safeParse({
      balance: "125.50",
      isReturnOrLoss: true,
    })

    assert.equal(parsed.success, true)
    if (parsed.success) {
      assert.equal(parsed.data.isReturnOrLoss, true)
    }
  })

  it("rejects a blank balance", () => {
    assert.equal(
      accountBalanceSchema.safeParse({ balance: "   " }).success,
      false
    )
  })

  it("rejects a balance that is not a number", () => {
    assert.equal(
      accountBalanceSchema.safeParse({ balance: "abc" }).success,
      false
    )
  })
})

describe("accountBalanceInvestmentOption", () => {
  it("offers a rendimiento when an investment balance rises", () => {
    const option = accountBalanceInvestmentOption("INVESTMENT", 250)

    assert.equal(option?.kind, "RETURN")
    assert.equal(option?.label, "Es un rendimiento")
  })

  it("offers a pérdida when an investment balance drops", () => {
    const option = accountBalanceInvestmentOption("INVESTMENT", -80)

    assert.equal(option?.kind, "LOSS")
    assert.equal(option?.label, "Es una pérdida")
  })

  it("hides the option for a bank account", () => {
    assert.equal(accountBalanceInvestmentOption("CHECKING", 250), null)
    assert.equal(accountBalanceInvestmentOption("SAVINGS", 250), null)
    assert.equal(accountBalanceInvestmentOption("CASH", 250), null)
  })

  it("hides the option when there is no difference", () => {
    assert.equal(accountBalanceInvestmentOption("INVESTMENT", 0), null)
    assert.equal(accountBalanceInvestmentOption("INVESTMENT", null), null)
  })
})

describe("accountBalanceAdjustmentKind", () => {
  it("sends RETURN only when an investment rise is marked", () => {
    assert.equal(
      accountBalanceAdjustmentKind({
        accountType: "INVESTMENT",
        difference: 250,
        isReturnOrLoss: true,
      }),
      "RETURN"
    )
    assert.equal(
      accountBalanceAdjustmentKind({
        accountType: "INVESTMENT",
        difference: 250,
        isReturnOrLoss: false,
      }),
      undefined
    )
  })

  it("sends LOSS only when an investment drop is marked", () => {
    assert.equal(
      accountBalanceAdjustmentKind({
        accountType: "INVESTMENT",
        difference: -80,
        isReturnOrLoss: true,
      }),
      "LOSS"
    )
  })

  it("never marks a bank adjustment as return or loss", () => {
    assert.equal(
      accountBalanceAdjustmentKind({
        accountType: "CHECKING",
        difference: 250,
        isReturnOrLoss: true,
      }),
      undefined
    )
  })

  it("omits the kind when the difference is zero", () => {
    assert.equal(
      accountBalanceAdjustmentKind({
        accountType: "INVESTMENT",
        difference: 0,
        isReturnOrLoss: true,
      }),
      undefined
    )
  })
})

describe("accountBalanceSuccessMessage", () => {
  it("names the marked return or loss", () => {
    assert.equal(
      accountBalanceSuccessMessage({ adjusted: true, kind: "RETURN" }),
      "Rendimiento registrado"
    )
    assert.equal(
      accountBalanceSuccessMessage({ adjusted: true, kind: "LOSS" }),
      "Pérdida registrada"
    )
  })

  it("keeps the correction message without kind", () => {
    assert.equal(
      accountBalanceSuccessMessage({ adjusted: true, kind: null }),
      "Saldo reajustado"
    )
    assert.equal(
      accountBalanceSuccessMessage({ adjusted: false, kind: "RETURN" }),
      "El saldo no cambió"
    )
  })
})
