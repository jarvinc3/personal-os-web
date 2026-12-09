import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { agentModuleLabel } from "@/src/modules/intelligence/lib/shared/agent-module-label"

describe("agentModuleLabel", () => {
  it("nombra los datos generales cuando el back no da módulo", () => {
    assert.equal(agentModuleLabel(null), "General")
    assert.equal(agentModuleLabel(undefined), "General")
    assert.equal(agentModuleLabel("   "), "General")
  })

  it("traduce el módulo de la ruta a su nombre visible", () => {
    assert.equal(agentModuleLabel("finance"), "Finanzas")
    assert.equal(agentModuleLabel("keep-awake"), "Keep Awake")
    assert.equal(agentModuleLabel(" finance "), "Finanzas")
  })

  it("conserva el slug desconocido en vez de inventar un nombre", () => {
    assert.equal(agentModuleLabel("podcasts"), "podcasts")
  })
})
