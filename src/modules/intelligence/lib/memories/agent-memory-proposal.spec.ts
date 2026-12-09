import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  agentMemoryProposalBadge,
  agentMemoryProposalNotice,
  agentMemoryProposalShowsDecision,
} from "@/src/modules/intelligence/lib/memories/agent-memory-proposal"

describe("agentMemoryProposalBadge", () => {
  it("no pinta etiqueta mientras la decisión está abierta", () => {
    assert.equal(agentMemoryProposalBadge("pending"), null)
  })

  it("resume el estado al terminar", () => {
    assert.deepEqual(agentMemoryProposalBadge("saved"), {
      label: "Guardado",
      variant: "success",
    })
    assert.equal(agentMemoryProposalBadge("discarded")?.label, "Descartado")
    assert.equal(agentMemoryProposalBadge("saving")?.label, "Guardando")
    assert.equal(agentMemoryProposalBadge("failed")?.variant, "destructive")
  })
})

describe("agentMemoryProposalNotice", () => {
  it("no escribe nada mientras la decisión sigue abierta", () => {
    assert.equal(
      agentMemoryProposalNotice({ state: "pending", failure: null }),
      null
    )
    assert.equal(
      agentMemoryProposalNotice({ state: "saving", failure: null }),
      null
    )
  })

  it("dice dónde queda el dato cuando se guarda", () => {
    assert.match(
      agentMemoryProposalNotice({ state: "saved", failure: null }) ?? "",
      /Ajustes › IA/
    )
  })

  it("explica que no se guardó al descartar", () => {
    assert.match(
      agentMemoryProposalNotice({ state: "discarded", failure: null }) ?? "",
      /No se guardó/
    )
  })

  it("muestra el mensaje del back cuando falla", () => {
    assert.equal(
      agentMemoryProposalNotice({
        state: "failed",
        failure:
          "Solo puedes guardar 100 datos; borra alguno antes de confirmar otro.",
      }),
      "Solo puedes guardar 100 datos; borra alguno antes de confirmar otro."
    )
  })

  it("no deja el fallo sin texto", () => {
    assert.match(
      agentMemoryProposalNotice({ state: "failed", failure: null }) ?? "",
      /No se pudo completar la operación/
    )
  })
})

describe("agentMemoryProposalShowsDecision", () => {
  it("deja decidir mientras está pendiente o tras un fallo", () => {
    assert.equal(agentMemoryProposalShowsDecision("pending"), true)
    assert.equal(agentMemoryProposalShowsDecision("failed"), true)
    assert.equal(agentMemoryProposalShowsDecision("saving"), true)
  })

  it("retira los botones cuando ya hay decisión", () => {
    assert.equal(agentMemoryProposalShowsDecision("saved"), false)
    assert.equal(agentMemoryProposalShowsDecision("discarded"), false)
  })
})
