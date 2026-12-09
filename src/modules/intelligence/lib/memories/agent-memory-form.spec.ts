import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  MAX_MEMORY_CHARS,
  agentMemoryLengthLabel,
  agentMemorySchema,
  buildAgentMemoryPayload,
} from "@/src/modules/intelligence/lib/memories/agent-memory-form"

function firstIssueMessage(content: string): string | undefined {
  const parsed = agentMemorySchema.safeParse({ content })

  return parsed.success ? undefined : parsed.error.issues[0]?.message
}

describe("agentMemorySchema", () => {
  it("pide escribir algo cuando el campo queda vacío", () => {
    assert.equal(firstIssueMessage(""), "Escribe el dato que quieres recordar.")
    assert.equal(
      firstIssueMessage("   "),
      "Escribe el dato que quieres recordar."
    )
  })

  it("corta en el mismo tope que aplica el back", () => {
    assert.equal(
      firstIssueMessage("a".repeat(MAX_MEMORY_CHARS + 1)),
      "El dato no puede pasar de 280 caracteres."
    )
    assert.equal(firstIssueMessage("a".repeat(MAX_MEMORY_CHARS)), undefined)
  })

  it("quita los espacios de los extremos antes de medir", () => {
    const parsed = agentMemorySchema.parse({
      content: "   El café va en Comida   ",
    })

    assert.equal(parsed.content, "El café va en Comida")
  })
})

describe("buildAgentMemoryPayload", () => {
  it("deja el dato en una sola línea, como lo guarda el back", () => {
    assert.deepEqual(
      buildAgentMemoryPayload({ content: "El  café\nva en   Comida" }),
      { content: "El café va en Comida" }
    )
  })
})

describe("agentMemoryLengthLabel", () => {
  it("muestra el avance sobre el tope", () => {
    assert.equal(agentMemoryLengthLabel(0), "0/280")
    assert.equal(agentMemoryLengthLabel(32), "32/280")
  })
})
