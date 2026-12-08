import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { getKeepAwakeCopy, getPipActionLabel } from "./session-copy.ts"

describe("keep-awake copy", () => {
  it("describes interrupted sessions without promising the lock survives hidden tabs", () => {
    const copy = getKeepAwakeCopy("interrupted", { supportsPip: true })
    assert.equal(copy.label, "Reintentando")
    assert.match(copy.description, /liberó|oculta|reintenta/i)
    assert.equal(copy.togglePressed, true)
    assert.equal(copy.canToggle, true)
  })

  it("disables the toggle while unsupported or busy", () => {
    assert.equal(
      getKeepAwakeCopy("unsupported", { supportsPip: false }).canToggle,
      false
    )
    assert.equal(
      getKeepAwakeCopy("activating", { supportsPip: true }).busy,
      true
    )
    assert.equal(
      getKeepAwakeCopy("pausing", { supportsPip: true }).canToggle,
      false
    )
    assert.equal(
      getKeepAwakeCopy("ending", { supportsPip: true }).canToggle,
      false
    )
  })

  it("offers continue and end on a paused session", () => {
    const copy = getKeepAwakeCopy("paused", { supportsPip: true })
    assert.equal(copy.label, "Pausada")
    assert.equal(copy.toggleLabel, "Continuar")
    assert.equal(copy.togglePressed, false)
    assert.equal(copy.canToggle, true)
    assert.equal(copy.canEnd, true)
    assert.match(copy.description, /misma sesión|continuar/i)
  })

  it("offers end only while a session exists", () => {
    assert.equal(getKeepAwakeCopy("idle", { supportsPip: true }).canEnd, false)
    assert.equal(getKeepAwakeCopy("active", { supportsPip: true }).canEnd, true)
    assert.equal(
      getKeepAwakeCopy("interrupted", { supportsPip: true }).canEnd,
      true
    )
    assert.equal(getKeepAwakeCopy("paused", { supportsPip: true }).canEnd, true)
    assert.equal(
      getKeepAwakeCopy("ending", { supportsPip: true }).canEnd,
      false
    )
  })

  it("labels the PiP action as focus when the miniplayer is already open", () => {
    assert.equal(getPipActionLabel(false), "Miniplayer")
    assert.equal(getPipActionLabel(true), "Enfocar miniplayer")
  })
})
