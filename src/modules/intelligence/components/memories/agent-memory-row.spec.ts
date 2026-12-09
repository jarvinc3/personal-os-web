import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AgentMemoryRow } from "@/src/modules/intelligence/components/memories/agent-memory-row"
import type { AgentMemory } from "@/src/modules/intelligence/types/memories.types"

function memory(overrides: Partial<AgentMemory> = {}): AgentMemory {
  return {
    id: "memory-1",
    moduleSlug: "finance",
    content: "El café va en Comida",
    confirmed: true,
    unused: false,
    createdAt: "2026-12-08T12:00:00.000Z",
    updatedAt: "2026-12-08T12:00:00.000Z",
    ...overrides,
  }
}

function renderRow(overrides: Partial<AgentMemory> = {}): string {
  return renderToStaticMarkup(
    createElement(AgentMemoryRow, {
      memory: memory(overrides),
      onEdit: () => {},
      onDelete: () => {},
    })
  )
}

describe("AgentMemoryRow", () => {
  it("marca «Sin usar» el dato que el back declara sin usar", () => {
    const html = renderRow({ unused: true })

    assert.match(html, /Sin usar/)
    assert.match(html, /El agente no lo usa desde hace seis meses/)
  })

  it("no deja la marca cuando el dato se usa recientemente", () => {
    const html = renderRow()

    assert.doesNotMatch(html, /Sin usar/)
  })

  it("conserva el dato y sus dos acciones", () => {
    const html = renderRow()

    assert.match(html, /El café va en Comida/)
    assert.match(html, /Editar «El café va en Comida»/)
    assert.match(html, /Borrar «El café va en Comida»/)
  })
})
