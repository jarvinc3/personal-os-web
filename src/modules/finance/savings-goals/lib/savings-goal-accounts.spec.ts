import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type {
  FinanceAccount,
  FinanceSavingsGoal,
} from "@/src/modules/finance/shared/types/entities.types"

import {
  eligibleGoalAccounts,
  isDedicatedGoalAccountType,
  savingsGoalProgressAmount,
} from "./savings-goal-accounts.ts"

function account(
  partial: Partial<FinanceAccount> & Pick<FinanceAccount, "id" | "type">
): FinanceAccount {
  return {
    institutionId: "inst-1",
    institutionName: "Banco",
    name: "Cuenta",
    currency: "DOP",
    accountNumberLast4: null,
    balance: "1000",
    earmarkedAmount: "0",
    freeBalance: "1000",
    color: null,
    isActive: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...partial,
  }
}

function goal(
  partial: Partial<FinanceSavingsGoal> & Pick<FinanceSavingsGoal, "id">
): FinanceSavingsGoal {
  return {
    name: "Meta",
    description: null,
    targetAmount: "1000",
    currentAmount: "0",
    currency: "DOP",
    targetDate: null,
    accountId: "acc-1",
    mode: "EARMARK",
    spendReducesProgress: false,
    isCompleted: false,
    completedAt: null,
    ...partial,
  }
}

describe("isDedicatedGoalAccountType", () => {
  it("solo permite inversion y ahorros", () => {
    assert.equal(isDedicatedGoalAccountType("INVESTMENT"), true)
    assert.equal(isDedicatedGoalAccountType("SAVINGS"), true)
    assert.equal(isDedicatedGoalAccountType("CHECKING"), false)
    assert.equal(isDedicatedGoalAccountType("CASH"), false)
  })
})

describe("eligibleGoalAccounts", () => {
  const accounts = [
    account({ id: "checking", type: "CHECKING" }),
    account({ id: "savings", type: "SAVINGS" }),
    account({ id: "investment", type: "INVESTMENT" }),
    account({ id: "cash", type: "CASH" }),
    account({ id: "archived", type: "SAVINGS", isActive: false }),
  ]

  it("en DEDICATED solo ofrece inversion o ahorros sin otra meta", () => {
    const eligible = eligibleGoalAccounts({
      accounts,
      goals: [
        goal({ id: "earmark-savings", accountId: "savings" }),
        goal({
          id: "other-dedicated",
          accountId: "investment",
          mode: "DEDICATED",
        }),
      ],
      mode: "DEDICATED",
    })
    assert.deepEqual(eligible, [])
  })

  it("en DEDICATED permite la cuenta propia al editar la meta", () => {
    const eligible = eligibleGoalAccounts({
      accounts,
      goals: [
        goal({
          id: "current",
          accountId: "investment",
          mode: "DEDICATED",
        }),
      ],
      mode: "DEDICATED",
      currentGoalId: "current",
    })
    assert.deepEqual(
      eligible.map((item) => item.id),
      ["savings", "investment"]
    )
  })

  it("en EARMARK excluye cuentas con meta dedicada y conserva las compartidas", () => {
    const eligible = eligibleGoalAccounts({
      accounts,
      goals: [
        goal({
          id: "dedicated",
          accountId: "investment",
          mode: "DEDICATED",
        }),
        goal({ id: "earmark", accountId: "checking" }),
      ],
      mode: "EARMARK",
    })
    assert.deepEqual(
      eligible.map((item) => item.id),
      ["checking", "savings", "cash"]
    )
  })

  it("no ofrece cuentas archivadas", () => {
    const eligible = eligibleGoalAccounts({
      accounts,
      goals: [],
      mode: "EARMARK",
    })
    assert.equal(
      eligible.some((item) => item.id === "archived"),
      false
    )
  })
})

describe("savingsGoalProgressAmount", () => {
  it("usa el saldo de la cuenta en una meta dedicada", () => {
    const dedicated = goal({
      id: "dedicated",
      mode: "DEDICATED",
      currentAmount: "100",
    })
    assert.equal(savingsGoalProgressAmount(dedicated, "2500"), "2500")
  })

  it("usa el monto de la meta cuando no hay saldo de cuenta", () => {
    const dedicated = goal({
      id: "dedicated",
      mode: "DEDICATED",
      currentAmount: "100",
    })
    assert.equal(savingsGoalProgressAmount(dedicated, null), "100")
  })

  it("conserva el monto de la meta en EARMARK", () => {
    const earmark = goal({ id: "earmark", currentAmount: "100" })
    assert.equal(savingsGoalProgressAmount(earmark, "2500"), "100")
  })
})
