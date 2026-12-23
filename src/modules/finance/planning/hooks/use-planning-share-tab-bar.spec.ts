import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { planningShareSelectionMode } from "@/src/modules/finance/planning/hooks/use-planning-share-tab-bar"

function modeInput(
  overrides: Partial<Parameters<typeof planningShareSelectionMode>[0]> = {}
) {
  return {
    active: true,
    selectedCount: 2,
    pendingLabel: "RD$ 4,250.00",
    debtorName: "Juan Pérez",
    onOpenShare: () => {},
    onSelectAll: () => {},
    onExit: () => {},
    ...overrides,
  }
}

describe("planningShareSelectionMode", () => {
  it("no registra selección cuando el modo de compartir está apagado", () => {
    assert.equal(planningShareSelectionMode(modeInput({ active: false })), null)
  })

  it("lleva la cuenta y el pendiente al header y las acciones al tab bar", () => {
    let shares = 0
    let selectedAll = 0
    let exits = 0
    const mode = planningShareSelectionMode(
      modeInput({
        onOpenShare: () => {
          shares += 1
        },
        onSelectAll: () => {
          selectedAll += 1
        },
        onExit: () => {
          exits += 1
        },
      })
    )
    assert.ok(mode)
    assert.equal(mode.count, 2)
    assert.equal(mode.detail, "Pendiente: RD$ 4,250.00")
    assert.deepEqual(
      mode.actions.map((action) => action.label),
      ["Compartir", "Todos de Juan"]
    )
    assert.equal(mode.actions[0]?.disabled, false)

    mode.actions[0]?.onSelect()
    mode.actions[1]?.onSelect()
    mode.onExit()
    assert.deepEqual([shares, selectedAll, exits], [1, 1, 1])
  })

  it("sin cobros elegidos oculta el pendiente y deshabilita Compartir", () => {
    const mode = planningShareSelectionMode(
      modeInput({
        selectedCount: 0,
        pendingLabel: "—",
        debtorName: null,
      })
    )
    assert.ok(mode)
    assert.equal(mode.count, 0)
    assert.equal(mode.detail, undefined)
    assert.deepEqual(
      mode.actions.map((action) => action.label),
      ["Compartir"]
    )
    assert.equal(mode.actions[0]?.disabled, true)
  })
})
