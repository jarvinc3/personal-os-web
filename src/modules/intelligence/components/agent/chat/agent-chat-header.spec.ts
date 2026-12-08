import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AgentChatHeader } from "@/src/modules/intelligence/components/agent/chat/agent-chat-header"

type HeaderProps = Parameters<typeof AgentChatHeader>[0]

function renderHeader(props: Partial<HeaderProps> = {}): string {
  return renderToStaticMarkup(
    createElement(AgentChatHeader, {
      contextLabel: "Finanzas · Movimientos",
      contextEnabled: true,
      showContextToggle: true,
      pending: false,
      onToggleContext: () => {},
      onOpenHistory: () => {},
      onNewChat: () => {},
      onClose: () => {},
      ...props,
    })
  )
}

describe("AgentChatHeader", () => {
  it("muestra el contexto de la pantalla y las acciones del chat", () => {
    const html = renderHeader()

    assert.match(html, /Finanzas · Movimientos/)
    assert.match(html, /aria-label="Historial de conversaciones"/)
    assert.match(html, /aria-label="Nuevo chat"/)
    assert.match(html, /aria-label="Cerrar el chat"/)
  })

  it("ofrece quitar el contexto cuando está activo", () => {
    const html = renderHeader({ contextEnabled: true })

    assert.match(html, /aria-label="Quitar contexto"/)
    assert.match(html, /title="Quitar contexto"/)
    assert.match(html, /<svg[^>]*aria-hidden/)
  })

  it("ofrece usar el contexto cuando está apagado", () => {
    const html = renderHeader({ contextEnabled: false })

    assert.match(html, /aria-label="Usar el contexto actual"/)
    assert.match(html, /title="Usar contexto"/)
  })

  it("esconde el interruptor de contexto cuando la pantalla no lo admite", () => {
    const html = renderHeader({ showContextToggle: false })

    assert.doesNotMatch(html, /Quitar contexto/)
    assert.doesNotMatch(html, /Usar el contexto actual/)
  })

  it("bloquea un chat nuevo mientras el agente responde", () => {
    const html = renderHeader({ pending: true })

    assert.match(html, /aria-label="Nuevo chat"[^>]*disabled/)
  })
})
