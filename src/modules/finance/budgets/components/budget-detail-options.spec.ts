import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  buildBudgetDetailOptions,
  buildBudgetDetailScreenActions,
} from "./budget-detail-options.ts"

describe("buildBudgetDetailOptions", () => {
  it("ofrece editar y eliminar, en ese orden", () => {
    const options = buildBudgetDetailOptions({
      busy: false,
      actions: { onEdit: () => {}, onDelete: () => {} },
    })

    assert.deepEqual(
      options.map((option) => option.title),
      ["Editar presupuesto", "Eliminar"]
    )
    assert.equal(options[1]?.destructive, true)
  })

  it("marca las dos acciones como rápidas para el deslizar", () => {
    const options = buildBudgetDetailOptions({
      busy: false,
      actions: { onEdit: () => {}, onDelete: () => {} },
    })

    assert.deepEqual(
      options.filter((option) => option.quickAction).map((option) => option.id),
      ["edit", "delete"]
    )
  })

  it("deshabilita eliminar mientras hay trabajo en curso", () => {
    const options = buildBudgetDetailOptions({
      busy: true,
      actions: { onEdit: () => {}, onDelete: () => {} },
    })

    assert.equal(
      options.find((option) => option.id === "delete")?.disabled,
      true
    )
  })
})

describe("buildBudgetDetailScreenActions", () => {
  it("abre la hoja de edición y pide confirmación para eliminar", () => {
    const calls: string[] = []
    const actions = buildBudgetDetailScreenActions({
      openBudgetSheet: () => calls.push("edit"),
      requestDelete: () => calls.push("delete"),
    })

    actions.onEdit()
    actions.onDelete()

    assert.deepEqual(calls, ["edit", "delete"])
  })
})
