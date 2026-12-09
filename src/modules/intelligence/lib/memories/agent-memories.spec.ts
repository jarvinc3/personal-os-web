import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { ApiError } from "@/src/config/api-client.utils"
import {
  agentMemoryErrorMessage,
  groupAgentMemories,
} from "@/src/modules/intelligence/lib/memories/agent-memories"
import type { AgentMemory } from "@/src/modules/intelligence/types/memories.types"

function memory(
  id: string,
  moduleSlug: string | null,
  content = "El café va en Comida"
): AgentMemory {
  return {
    id,
    moduleSlug,
    content,
    confirmed: true,
    unused: false,
    createdAt: "2026-12-08T12:00:00.000Z",
    updatedAt: "2026-12-08T12:00:00.000Z",
  }
}

describe("groupAgentMemories", () => {
  it("sin memorias no hay grupos", () => {
    assert.deepEqual(groupAgentMemories([]), [])
  })

  it("pone los datos generales primero y ordena los módulos por nombre", () => {
    const groups = groupAgentMemories([
      memory("1", "finance"),
      memory("2", null),
      memory("3", "agenda"),
      memory("4", "finance"),
    ])

    assert.deepEqual(
      groups.map((group) => group.label),
      ["General", "Agenda", "Finanzas"]
    )
    assert.deepEqual(
      groups.map((group) => group.memories.map((item) => item.id)),
      [["2"], ["3"], ["1", "4"]]
    )
  })

  it("un slug vacío también cuenta como general", () => {
    const groups = groupAgentMemories([memory("1", "  "), memory("2", null)])

    assert.deepEqual(
      groups.map((group) => group.slug),
      [null]
    )
    assert.equal(groups[0]?.memories.length, 2)
  })
})

describe("agentMemoryErrorMessage", () => {
  it("explica que el dato ya no existe cuando la API responde 404", () => {
    assert.equal(
      agentMemoryErrorMessage(new ApiError(404, "Memoria no encontrada")),
      "Ese dato ya no está guardado."
    )
  })

  it("deja pasar el mensaje del back para el tope alcanzado", () => {
    const limitMessage =
      "Solo puedes guardar 100 datos; borra alguno antes de confirmar otro."

    assert.equal(
      agentMemoryErrorMessage(new ApiError(409, limitMessage)),
      limitMessage
    )
  })

  it("usa el mensaje del error cuando no viene del API", () => {
    assert.equal(
      agentMemoryErrorMessage(new Error("Se cayó la red")),
      "Se cayó la red"
    )
  })

  it("no deja el aviso vacío cuando el fallo no trae mensaje", () => {
    assert.equal(
      agentMemoryErrorMessage({}),
      "No se pudo completar la operación. Inténtalo otra vez."
    )
    assert.equal(
      agentMemoryErrorMessage(new Error("")),
      "No se pudo completar la operación. Inténtalo otra vez."
    )
  })
})
