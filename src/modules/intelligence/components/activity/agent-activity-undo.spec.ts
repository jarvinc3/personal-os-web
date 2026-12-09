import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AgentActivityUndo } from "@/src/modules/intelligence/components/activity/agent-activity-undo"

type UndoProps = Parameters<typeof AgentActivityUndo>[0]

function renderUndo(props: Partial<UndoProps> = {}): string {
  return renderToStaticMarkup(
    createElement(AgentActivityUndo, {
      undoState: "available",
      blockedReason: null,
      undoing: false,
      onUndo: () => {},
      ...props,
    })
  )
}

describe("AgentActivityUndo", () => {
  it("ofrece deshacer cuando el back lo permite", () => {
    const html = renderUndo()

    assert.match(html, />Deshacer</)
    assert.doesNotMatch(html, / disabled=""/)
    assert.doesNotMatch(html, /aria-describedby/)
  })

  it("deshabilita deshacer y explica el motivo del back", () => {
    const html = renderUndo({
      undoState: "blocked",
      blockedReason: "El plazo para deshacer venció.",
    })

    assert.match(html, / disabled=""/)
    assert.match(html, /aria-describedby="[^"]+"/)
    assert.match(html, /El plazo para deshacer venció\./)
  })

  it("no muestra el motivo mientras la acción se puede deshacer", () => {
    const html = renderUndo({
      blockedReason: "No debería leerse.",
    })

    assert.doesNotMatch(html, /No debería leerse/)
  })

  it("mientras deshace se bloquea y lo dice", () => {
    const html = renderUndo({ undoing: true })

    assert.match(html, /Deshaciendo…/)
    assert.match(html, / disabled=""/)
  })
})
