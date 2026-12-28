import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  SAVINGS_GOAL_DELETE_DESCRIPTION,
  buildSavingsGoalDetailOptions,
  buildSavingsGoalDetailScreenActions,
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
})

describe("buildSavingsGoalDetailOptions", () => {
  it("conserva el orden de aporte, retiro, editar y eliminar", () => {
    const options = buildSavingsGoalDetailOptions({
      busy: false,
      actions: actionsOf().actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["add-contribution", "withdraw", "edit", "delete"]
    )
    assert.equal(options.at(-1)?.destructive, true)
  })

  it("marca agregar aporte y retirar dinero como acciones rápidas", () => {
    const options = buildSavingsGoalDetailOptions({
      busy: false,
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
