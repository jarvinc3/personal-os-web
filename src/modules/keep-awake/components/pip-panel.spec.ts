import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { PipPanel } from "@/src/modules/keep-awake/components/pip-panel"

function renderPanel(input: {
  phase: "active" | "paused" | "idle"
  label?: string
}): string {
  return renderToStaticMarkup(
    createElement(PipPanel, {
      phase: input.phase,
      timerDisplay: { label: "Restante", seconds: 60, mode: "countdown" },
      onToggle: () => {},
    })
  )
}

describe("PipPanel", () => {
  it("pinta el botón activo con texto del fondo, legible en oscuro", () => {
    const markup = renderPanel({ phase: "active" })

    assert.match(markup, /bg-success/)
    assert.match(markup, /text-background/)
    assert.doesNotMatch(markup, /text-white/)
    assert.match(markup, /Pausar/)
  })

  it("pinta el botón de terminar con texto del fondo", () => {
    const markup = renderPanel({ phase: "idle" })

    assert.match(markup, /bg-destructive/)
    assert.match(markup, /text-background/)
    assert.doesNotMatch(markup, /text-white/)
    assert.match(markup, /Activar/)
  })

  it("no fuerza un color cuando la sesión está pausada", () => {
    const markup = renderPanel({ phase: "paused" })

    assert.doesNotMatch(markup, /bg-success/)
    assert.doesNotMatch(markup, /bg-destructive/)
    assert.match(markup, /Continuar/)
  })
})
