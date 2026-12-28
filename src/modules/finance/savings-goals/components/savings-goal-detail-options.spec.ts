import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  SAVINGS_GOAL_DEDICATED_DELETE_DESCRIPTION,
  SAVINGS_GOAL_DELETE_DESCRIPTION,
  buildSavingsGoalDetailOptions,
  buildSavingsGoalDetailScreenActions,
  savingsGoalDeleteDescription,
} from "./savings-goal-detail-options.ts"

function actionsOf() {
  const calls: string[] = []
  return {
    calls,
    actions: {
      onAddContribution: () => calls.push("add"),
      onWithdraw: () => calls.push("withdraw"),
      onEdit: () => calls.push("edit"),
      onDelete: () => calls.push("delete"),
    },
  }
}

describe("SAVINGS_GOAL_DELETE_DESCRIPTION", () => {
  it("avisa que la meta se puede deshacer después", () => {
    assert.match(SAVINGS_GOAL_DELETE_DESCRIPTION, /puedes deshacerlo/i)
    assert.doesNotMatch(
      SAVINGS_GOAL_DELETE_DESCRIPTION,
      /no se puede deshacer/i
    )
  })

  it("en una meta dedicada aclara que la cuenta y el dinero se conservan", () => {
    assert.match(
      SAVINGS_GOAL_DEDICATED_DELETE_DESCRIPTION,
      /cuenta y su dinero se conservan/i
    )
    assert.equal(
      savingsGoalDeleteDescription("DEDICATED"),
      SAVINGS_GOAL_DEDICATED_DELETE_DESCRIPTION
    )
    assert.equal(
      savingsGoalDeleteDescription("EARMARK"),
      SAVINGS_GOAL_DELETE_DESCRIPTION
    )
  })
})

describe("buildSavingsGoalDetailOptions", () => {
  it("conserva el orden de aporte, retiro, editar y eliminar en EARMARK", () => {
    const options = buildSavingsGoalDetailOptions({
      busy: false,
      mode: "EARMARK",
      actions: actionsOf().actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["add-contribution", "withdraw", "edit", "delete"]
    )
    assert.equal(options.at(-1)?.destructive, true)
  })

  it("no ofrece aportes ni retiros en una meta dedicada", () => {
    const options = buildSavingsGoalDetailOptions({
      busy: false,
      mode: "DEDICATED",
      actions: actionsOf().actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["edit", "delete"]
    )
    assert.equal(
      options.some((option) => option.quickAction),
      false
    )
  })

  it("marca agregar aporte y retirar dinero como acciones rápidas", () => {
    const options = buildSavingsGoalDetailOptions({
      busy: false,
      mode: "EARMARK",
      actions: actionsOf().actions,
    })

    assert.deepEqual(
      options.filter((option) => option.quickAction).map((option) => option.id),
      ["add-contribution", "withdraw"]
    )
  })

  it("deshabilita eliminar mientras hay trabajo en curso", () => {
    const options = buildSavingsGoalDetailOptions({
      busy: true,
      mode: "EARMARK",
      actions: actionsOf().actions,
    })

    assert.equal(
      options.find((option) => option.id === "delete")?.disabled,
      true
    )
  })
})

describe("buildSavingsGoalDetailScreenActions", () => {
  it("abre cada hoja de destino sin cerrar la de opciones", () => {
    const calls: string[] = []
    const actions = buildSavingsGoalDetailScreenActions({
      openGoal: () => calls.push("goal"),
      openContribution: () => calls.push("contribution"),
      openWithdrawal: () => calls.push("withdrawal"),
      requestDelete: () => calls.push("delete"),
    })

    actions.onAddContribution()
    actions.onWithdraw()
    actions.onEdit()
    actions.onDelete()

    assert.deepEqual(calls, ["contribution", "withdrawal", "goal", "delete"])
  })
})
