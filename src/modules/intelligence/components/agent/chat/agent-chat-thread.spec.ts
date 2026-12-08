import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AgentChatThread } from "@/src/modules/intelligence/components/agent/chat/agent-chat-thread"
import type { AgentChatUiMessage } from "@/src/modules/intelligence/types/agent-chat.types"

type ThreadProps = Parameters<typeof AgentChatThread>[0]

const MESSAGES: AgentChatUiMessage[] = [
  {
    id: "user-0",
    role: "user",
    content: "¿Cómo voy con Alimentación?",
    status: "done",
  },
  {
    id: "assistant-1",
    role: "assistant",
    content: "Llevas RD$4,200 de RD$6,500.",
    status: "done",
  },
]

function renderThread(props: Partial<ThreadProps> = {}): string {
  return renderToStaticMarkup(
    createElement(AgentChatThread, {
      messages: [],
      contextLabel: "Finanzas · Movimientos",
      isLoading: false,
      hasLoadError: false,
      onRetryLoad: () => {},
      onRetryTurn: () => {},
      retryAssistantId: null,
      onClose: () => {},
      pullToClose: false,
      ...props,
    })
  )
}

describe("AgentChatThread", () => {
  it("espera la conversación con un indicador de carga", () => {
    const html = renderThread({ isLoading: true })

    assert.match(html, /py-16/)
    assert.doesNotMatch(html, /Reintentar/)
    assert.doesNotMatch(html, /Pregúntale al agente/)
  })

  it("ante un fallo de carga ofrece reintentar sin perder el hilo", () => {
    const html = renderThread({ hasLoadError: true })

    assert.match(html, /No se pudo cargar la conversación/)
    assert.match(html, /Reintentar/)
  })

  it("explica el vacío con el contexto de la pantalla", () => {
    const html = renderThread()

    assert.match(html, /Pregúntale al agente/)
    assert.match(html, /Usa el contexto de Finanzas · Movimientos/)
  })

  it("pinta la conversación completa cuando hay mensajes", () => {
    const html = renderThread({ messages: MESSAGES })

    assert.match(html, /¿Cómo voy con Alimentación\?/)
    assert.match(html, /Llevas RD\$4,200 de RD\$6,500\./)
    assert.doesNotMatch(html, /Pregúntale al agente/)
  })

  it("muestra el pie cuando la pantalla lo necesita", () => {
    const html = renderThread({
      messages: MESSAGES,
      footer: createElement("p", null, "Compositor"),
    })

    assert.match(html, /Compositor/)
  })
})
