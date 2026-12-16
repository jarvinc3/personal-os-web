import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildSavingsGoalDetailOptions } from "./savings-goal-detail-options.ts"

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
