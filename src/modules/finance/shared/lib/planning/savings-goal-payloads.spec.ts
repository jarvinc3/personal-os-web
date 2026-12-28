import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  buildSavingsGoalBody,
  buildSavingsGoalContributionBody,
} from "./savings-goal-payloads.ts"

const goal = {
  name: "Vacaciones",
  targetAmount: "1000",
  accountId: "acc-1",
}

describe("buildSavingsGoalBody", () => {
  it("builds the smallest goal and clears the date", () => {
    assert.deepEqual(buildSavingsGoalBody(goal), {
      ok: true,
      body: {
        name: "Vacaciones",
        targetAmount: 1000,
        accountId: "acc-1",
        targetDate: null,
      },
    })
  })

  it("rejects a goal without a name", () => {
    assert.deepEqual(buildSavingsGoalBody({ ...goal, name: " " }), {
      ok: false,
      error: "Nombre obligatorio",
    })
  })

  it("rejects a target that cannot be read or is zero", () => {
    assert.deepEqual(buildSavingsGoalBody({ ...goal, targetAmount: "mil" }), {
      ok: false,
      error: "Meta inválido",
    })
    assert.deepEqual(buildSavingsGoalBody({ ...goal, targetAmount: "0" }), {
      ok: false,
      error: "La meta debe ser mayor que 0",
    })
  })

  it("requires the account that holds the money", () => {
    assert.deepEqual(buildSavingsGoalBody({ ...goal, accountId: "  " }), {
      ok: false,
      error: "Cuenta obligatoria",
    })
  })

  it("rejects an already saved amount that cannot be read", () => {
    assert.deepEqual(buildSavingsGoalBody({ ...goal, currentAmount: "algo" }), {
      ok: false,
      error: "Ahorrado inválido",
    })
  })

  it("sends the already saved amount only on create", () => {
    const created = buildSavingsGoalBody({ ...goal, currentAmount: "250" })
    assert.equal(created.ok, true)
    if (!created.ok) {
      return
    }
    assert.equal(created.body.currentAmount, 250)

    const updated = buildSavingsGoalBody(
      { ...goal, currentAmount: "250" },
      { isUpdate: true }
    )
    assert.equal(updated.ok, true)
    if (!updated.ok) {
      return
    }
    assert.equal("currentAmount" in updated.body, false)
  })

  it("ignores the saved amount on a dedicated goal", () => {
    const created = buildSavingsGoalBody({
      ...goal,
      mode: "DEDICATED",
      currentAmount: "250",
    })
    assert.equal(created.ok, true)
    if (!created.ok) {
      return
    }
    assert.equal(created.body.mode, "DEDICATED")
    assert.equal("currentAmount" in created.body, false)
  })

  it("normalizes the mode, the description and the currency", () => {
    const built = buildSavingsGoalBody({
      ...goal,
      mode: "DEDICATED",
      description: " Playa ",
      currency: "usd",
      targetDate: "2026-12-24",
    })
    assert.deepEqual(built, {
      ok: true,
      body: {
        name: "Vacaciones",
        targetAmount: 1000,
        accountId: "acc-1",
        mode: "DEDICATED",
        description: "Playa",
        currency: "USD",
        targetDate: "2026-12-24",
      },
    })
  })

  it("rejects a target date that is not an ISO day", () => {
    assert.deepEqual(
      buildSavingsGoalBody({ ...goal, targetDate: "24/12/2026" }),
      { ok: false, error: "Fecha inválida" }
    )
  })
})

describe("buildSavingsGoalContributionBody", () => {
  it("builds the smallest contribution", () => {
    assert.deepEqual(buildSavingsGoalContributionBody({ amount: "50" }), {
      ok: true,
      body: { amount: 50 },
    })
  })

  it("rejects an amount that cannot be read or is not positive", () => {
    assert.deepEqual(buildSavingsGoalContributionBody({ amount: "algo" }), {
      ok: false,
      error: "Aporte inválido",
    })
    assert.deepEqual(buildSavingsGoalContributionBody({ amount: "0" }), {
      ok: false,
      error: "El monto debe ser mayor que 0",
    })
  })

  it("rejects a date that is not an ISO day", () => {
    assert.deepEqual(
      buildSavingsGoalContributionBody({ amount: "50", date: "ayer" }),
      { ok: false, error: "Fecha inválida" }
    )
  })

  it("keeps the kind, the date, the note and the accounts it moves", () => {
    const built = buildSavingsGoalContributionBody({
      amount: "50",
      kind: "WITHDRAWAL",
      date: "2026-02-01",
      notes: " Retiro ",
      fromAccountId: "acc-1",
      toAccountId: "acc-2",
      fromTransferGroupId: "grp-1",
    })
    assert.deepEqual(built, {
      ok: true,
      body: {
        amount: 50,
        kind: "WITHDRAWAL",
        date: "2026-02-01",
        notes: "Retiro",
        fromAccountId: "acc-1",
        toAccountId: "acc-2",
        fromTransferGroupId: "grp-1",
      },
    })
  })
})
