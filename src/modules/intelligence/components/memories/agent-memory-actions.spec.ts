import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildAgentMemoryActions } from "@/src/modules/intelligence/components/memories/agent-memory-actions"

describe("buildAgentMemoryActions", () => {
  it("ofrece Editar y Borrar como acciones rápidas, con Borrar destructiva", () => {
    const actions = buildAgentMemoryActions({
      onEdit: () => {},
      onDelete: () => {},
    })

    assert.deepEqual(
      actions.map((action) => action.label),
      ["Editar", "Borrar"]
    )
    assert.equal(actions[1]?.destructive, true)
    assert.equal(
      actions.every((action) => action.quickAction),
      true
    )
  })

  it("ejecuta la acción elegida", () => {
    const tapped: string[] = []
    const actions = buildAgentMemoryActions({
      onEdit: () => tapped.push("edit"),
      onDelete: () => tapped.push("delete"),
    })

    actions[1]?.onSelect()

    assert.deepEqual(tapped, ["delete"])
  })
})
