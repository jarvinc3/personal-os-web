import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { FabTrigger } from "@/src/shared/components/fab/fab-trigger"

const handlers = {
  onPointerDown: () => {},
  onPointerMove: () => {},
  onPointerUp: () => {},
  onPointerLeave: () => {},
  onPointerCancel: () => {},
  onContextMenu: () => {},
}

function renderTrigger(progress: number): string {
  return renderToStaticMarkup(
    createElement(FabTrigger, {
      label: "Acciones",
      isOpen: false,
      progress,
      handlers,
      onToggle: () => {},
    })
  )
}

describe("FabTrigger", () => {
  it("usa el par de tokens del color primario, no blanco fijo", () => {
    const markup = renderTrigger(0)

    assert.match(markup, /bg-primary/)
    assert.match(markup, /text-primary-foreground/)
    assert.doesNotMatch(markup, /text-white/)
  })

  it("pinta el anillo del pulsado con el mismo token", () => {
    const markup = renderTrigger(50)

    assert.match(markup, /stroke-primary-foreground/)
    assert.doesNotMatch(markup, /stroke-white/)
  })
})
