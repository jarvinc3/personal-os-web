import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AgentUsageMeterView } from "@/src/modules/intelligence/components/agent/overlay/agent-usage-meter"
import type { AgentUsage } from "@/src/modules/intelligence/types/agent-chat.types"

function usage(overrides: Partial<AgentUsage> = {}): AgentUsage {
  return {
    usedPercent: 74,
    remainingPercent: 26,
    state: "normal",
    resetAt: "2026-12-10T04:00:00.000Z",
    ...overrides,
  }
}

function renderMeter(overrides: Partial<AgentUsage> = {}): string {
  return renderToStaticMarkup(
    createElement(AgentUsageMeterView, { usage: usage(overrides) })
  )
}

/** Ni dinero, ni tokens, ni cantidad de mensajes. */
function assertNoTechnicalFigures(html: string): void {
  assert.doesNotMatch(
    html,
    /\$|USD|dólar|dólares|token|tokens|mensaje|mensajes/i
  )
}

describe("AgentUsageMeterView", () => {
  it("muestra el porcentaje usado y ningún aviso con el uso normal", () => {
    const html = renderMeter()

    assert.match(html, /74 % usado hoy/)
    assert.match(html, /data-state="normal"/)
    assert.doesNotMatch(html, /agent-usage-notice/)
    assertNoTechnicalFigures(html)
  })

  it("avisa en el estado de aviso con el porcentaje del back", () => {
    const html = renderMeter({ usedPercent: 85, state: "warning" })

    assert.match(html, /85 % usado hoy/)
    assert.match(html, /Vas por el 85 % de tu uso de IA de hoy\./)
    assert.match(html, /text-warning/)
    assert.match(html, /aria-live="polite"/)
    assert.match(html, /Te acercas al tope diario de IA\./)
    assertNoTechnicalFigures(html)
  })

  it("al agotarse explica el freno sin bloquear nada", () => {
    const html = renderMeter({ usedPercent: 100, state: "exhausted" })

    assert.match(html, /100 % usado hoy/)
    assert.match(
      html,
      /El agente sigue respondiendo consultas, pero no hará cambios hasta mañana\./
    )
    assert.match(html, /text-destructive/)
    assert.doesNotMatch(html, /\sdisabled=""/)
    assertNoTechnicalFigures(html)
  })
})
