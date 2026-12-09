import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { BarChart3Icon, BrainCircuitIcon } from "lucide-react"

import { agentModuleVisual } from "@/src/modules/intelligence/lib/shared/agent-module-visuals"

describe("agentModuleVisual", () => {
  it("usa el icono y el color de la app dueña del dato", () => {
    assert.equal(agentModuleVisual("finance").icon, BarChart3Icon)
    assert.equal(agentModuleVisual("finance").accent, "#10B981")
  })

  it("cae en el icono del agente sin módulo o con uno desconocido", () => {
    assert.equal(agentModuleVisual(null).icon, BrainCircuitIcon)
    assert.equal(agentModuleVisual("  ").icon, BrainCircuitIcon)
    assert.equal(agentModuleVisual("podcasts").icon, BrainCircuitIcon)
  })
})
