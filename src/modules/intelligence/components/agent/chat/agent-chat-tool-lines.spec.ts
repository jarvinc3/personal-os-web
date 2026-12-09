import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AgentChatToolLines } from "@/src/modules/intelligence/components/agent/chat/agent-chat-tool-lines"
import type { AgentChatToolLine } from "@/src/modules/intelligence/types/agent-chat.types"

function toolLine(
  overrides: Partial<AgentChatToolLine> = {}
): AgentChatToolLine {
  return {
    callId: "call-1",
    label: "Consultando presupuestos de diciembre…",
    status: "running",
    ...overrides,
  }
}

function renderLines(tools: readonly AgentChatToolLine[] | undefined): string {
  return renderToStaticMarkup(createElement(AgentChatToolLines, { tools }))
}

describe("AgentChatToolLines", () => {
  it("no pinta nada en un turno sin herramientas", () => {
    assert.equal(renderLines(undefined), "")
    assert.equal(renderLines([]), "")
  })

  it("pinta una consulta sola en su línea y la anuncia", () => {
    const html = renderLines([toolLine()])

    assert.match(html, /Consultando presupuestos de diciembre…/)
    assert.match(html, /data-status="running"/)
    assert.match(html, /aria-live="polite"/)
    assert.doesNotMatch(html, /Consulté 1 cosas/)
  })

  it("muestra las líneas mientras alguna consulta corre", () => {
    const html = renderLines([
      toolLine({
        callId: "call-1",
        label: "Consulté tus cuentas",
        status: "done",
      }),
      toolLine({ callId: "call-2", label: "Consultando tarjetas…" }),
    ])

    assert.match(html, /Consulté tus cuentas/)
    assert.match(html, /Consultando tarjetas…/)
    assert.match(html, /aria-live="polite"/)
  })

  it("agrupa dos consultas terminadas y las deja plegadas", () => {
    const html = renderLines([
      toolLine({
        callId: "call-1",
        label: "Consulté tus cuentas",
        status: "done",
      }),
      toolLine({
        callId: "call-2",
        label: "Consulté tus tarjetas",
        status: "done",
      }),
    ])

    assert.match(html, /Consulté 2 cosas/)
    assert.doesNotMatch(html, /data-slot="trace-line"/)
    assert.doesNotMatch(html, /aria-live="polite"/)
  })

  it("nombra la falla en el grupo", () => {
    const html = renderLines([
      toolLine({
        callId: "call-1",
        label: "No pude leer la tarjeta",
        status: "error",
      }),
      toolLine({
        callId: "call-2",
        label: "Consulté tus cuentas",
        status: "done",
      }),
    ])

    assert.match(html, /Consulté 2 cosas, 1 falló/)
  })

  it("pinta en rojo una consulta fallida y el mensaje del back", () => {
    const html = renderLines([
      toolLine({ label: "No pude leer la tarjeta", status: "error" }),
    ])

    assert.match(html, /data-status="error"/)
    assert.match(html, /No pude leer la tarjeta/)
    assert.match(html, /lucide-circle-alert/)
  })
})
