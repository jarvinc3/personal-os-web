import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AgentActionUndoLineView } from "@/src/modules/intelligence/components/agent/chat/action-undo/agent-action-undo-line"

type UndoLineViewInput = Parameters<typeof AgentActionUndoLineView>[0]

function renderLine(overrides: Partial<UndoLineViewInput> = {}): string {
  const props: UndoLineViewInput = {
    title: "Tope de Comida 6,500 → 8,000",
    undone: false,
    undoable: true,
    blockedReason: null,
    undoing: false,
    failure: null,
    onUndo: () => {},
    ...overrides,
  }

  return renderToStaticMarkup(createElement(AgentActionUndoLineView, props))
}

describe("AgentActionUndoLineView", () => {
  it("muestra lo aplicado y un Deshacer activo", () => {
    const html = renderLine()

    assert.match(html, /Apliqué: Tope de Comida 6,500 → 8,000/)
    assert.match(html, /<button[^>]*>.*Deshacer/s)
    assert.doesNotMatch(html, /<button[^>]*\sdisabled=""/)
  })

  it("deshabilita Deshacer con el motivo del back y lo enlaza al botón", () => {
    const html = renderLine({
      undoable: false,
      blockedReason: "El plazo para deshacer venció.",
    })

    assert.match(html, /<button[^>]*\sdisabled=""/)
    assert.match(html, /El plazo para deshacer venció\./)
    assert.match(html, /aria-describedby="[^"]+"/)
  })

  it("no deja el motivo colgando cuando el back no lo manda", () => {
    const html = renderLine({ undoable: false, blockedReason: null })

    assert.match(html, /<button[^>]*\sdisabled=""/)
    assert.doesNotMatch(html, /aria-describedby/)
  })

  it("cuenta el deshacer en curso sin repetir el botón", () => {
    const html = renderLine({ undoing: true })

    assert.match(html, /Deshaciendo…/)
    assert.match(html, /<button[^>]*\sdisabled=""/)
  })

  it("pasa a pasado y quita el botón cuando ya se deshizo", () => {
    const html = renderLine({ undone: true, undoable: false })

    assert.match(html, /Deshice: Tope de Comida 6,500 → 8,000/)
    assert.doesNotMatch(html, /<button/)
  })

  it("explica el conflicto sin mover el estado de la línea", () => {
    const html = renderLine({
      failure: "El registro cambió después de aplicar la acción.",
    })

    assert.match(html, /Apliqué: Tope de Comida/)
    assert.match(html, /El registro cambió después de aplicar la acción\./)
    assert.match(html, /text-destructive/)
  })
})
