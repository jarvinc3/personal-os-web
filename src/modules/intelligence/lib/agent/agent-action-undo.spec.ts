import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { ApiError } from "@/src/config/api-client.utils"

import {
  agentActionUndoLineText,
  describeAgentUndoFailure,
} from "./agent-action-undo.ts"

describe("agentActionUndoLineText", () => {
  it("nombra lo que el agente aplicó con el título del back", () => {
    assert.equal(
      agentActionUndoLineText({
        title: "Tope de Comida 6,500 → 8,000",
        undone: false,
      }),
      "Apliqué: Tope de Comida 6,500 → 8,000"
    )
  })

  it("pasa al pasado cuando se deshizo", () => {
    assert.equal(
      agentActionUndoLineText({
        title: "Tope de Comida 6,500 → 8,000",
        undone: true,
      }),
      "Deshice: Tope de Comida 6,500 → 8,000"
    )
  })
})

describe("describeAgentUndoFailure", () => {
  it("muestra el motivo en español que entrega el back en un conflicto", () => {
    const conflict = new ApiError(
      409,
      "El registro cambió después de aplicar la acción."
    )

    assert.equal(
      describeAgentUndoFailure(conflict),
      "El registro cambió después de aplicar la acción."
    )
  })

  it("explica una acción que ya no existe", () => {
    assert.equal(
      describeAgentUndoFailure(new ApiError(404, "No encontrada")),
      "La acción ya no existe."
    )
  })

  it("cae al mensaje del API para el resto de fallos", () => {
    assert.equal(
      describeAgentUndoFailure(new ApiError(500, "Falló el servidor")),
      "Falló el servidor"
    )
  })

  it("no muestra un error que no viene del API", () => {
    assert.equal(
      describeAgentUndoFailure(new Error("socket closed")),
      "No se pudo deshacer. Inténtalo otra vez."
    )
  })
})
