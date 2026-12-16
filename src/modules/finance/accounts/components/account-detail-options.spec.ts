import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildAccountDetailOptions } from "./account-detail-options.ts"

function actionsOf() {
  const calls: string[] = []
  return {
    calls,
    actions: {
      onEdit: () => calls.push("edit"),
      onAdjustBalance: () => calls.push("balance"),
      onReconcile: () => calls.push("reconcile"),
      onHistory: () => calls.push("history"),
      onArchive: () => calls.push("archive"),
      onDelete: () => calls.push("delete"),
    },
  }
}

describe("buildAccountDetailOptions", () => {
  it("conserva el orden de editar, saldo, conciliar, historial, archivar y eliminar", () => {
    const options = buildAccountDetailOptions({
      busy: false,
      actions: actionsOf().actions,
    })

    assert.deepEqual(
      options.map((option) => option.id),
      ["edit", "balance", "reconcile", "history", "archive", "delete"]
    )
    assert.equal(options.at(-1)?.destructive, true)
  })

  it("marca ajustar saldo y archivar como acciones rápidas", () => {
    const options = buildAccountDetailOptions({
      busy: false,
      actions: actionsOf().actions,
    })

    assert.deepEqual(
      options.filter((option) => option.quickAction).map((option) => option.id),
      ["balance", "archive"]
    )
  })

  it("deshabilita archivar y eliminar mientras hay trabajo en curso", () => {
    const options = buildAccountDetailOptions({
      busy: true,
      actions: actionsOf().actions,
    })

    assert.equal(
      options.find((option) => option.id === "archive")?.disabled,
      true
    )
    assert.equal(
      options.find((option) => option.id === "delete")?.disabled,
      true
    )
  })
})
