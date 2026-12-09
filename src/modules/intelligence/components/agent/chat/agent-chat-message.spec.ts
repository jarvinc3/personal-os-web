import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AgentChatMessage } from "@/src/modules/intelligence/components/agent/chat/agent-chat-message"
import type { AgentChatUiMessage } from "@/src/modules/intelligence/types/agent-chat.types"

function renderMessage(message: AgentChatUiMessage, onRetry?: () => void) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(AgentChatMessage, { message, onRetry })
    )
  )
}

function assistant(message: Partial<AgentChatUiMessage>): AgentChatUiMessage {
  return {
    id: "assistant-1",
    role: "assistant",
    content: "",
    status: "done",
    ...message,
  }
}

describe("AgentChatMessage", () => {
  it("pinta el turno del usuario a la derecha, con sus saltos de línea", () => {
    const html = renderMessage({
      id: "user-1",
      role: "user",
      content: "¿Cómo voy\ncon Alimentación?",
      status: "done",
    })

    assert.match(html, /¿Cómo voy\ncon Alimentación\?/)
    assert.match(html, /whitespace-pre-wrap/)
  })

  it("espera el primer trozo de la respuesta con puntos de escritura", () => {
    const html = renderMessage(assistant({ status: "streaming", content: "" }))

    assert.match(html, /animate-pulse/)
    assert.doesNotMatch(html, /Respuesta del agente</)
    assert.match(html, /El agente está respondiendo/)
  })

  it("deja el cursor al final mientras la respuesta sigue llegando", () => {
    const html = renderMessage(
      assistant({ status: "streaming", content: "Llevas RD$4,200" })
    )

    assert.match(html, /Llevas RD\$4,200/)
    assert.match(html, /ml-0\.5 inline-block h-3\.5/)
    assert.match(html, /El agente está respondiendo/)
  })

  it("cierra el turno del agente sin cursor ni aviso de espera", () => {
    const html = renderMessage(
      assistant({ status: "done", content: "Llevas RD$4,200" })
    )

    assert.doesNotMatch(html, /ml-0\.5 inline-block h-3\.5/)
    assert.match(html, /Respuesta del agente/)
  })

  it("muestra el fallo con su reintento cuando el turno se rompió", () => {
    const html = renderMessage(
      assistant({
        status: "error",
        error: {
          code: "AI_PROVIDER_ERROR",
          title: "El agente no respondió",
          message: "Vuelve a intentarlo en un momento.",
          isRetryable: true,
        },
      }),
      () => {}
    )

    assert.match(html, /El agente no respondió/)
    assert.match(html, /Vuelve a intentarlo en un momento\./)
    assert.match(html, /Reintentar/)
  })

  it("no ofrece reintentar un fallo que no se arregla reintentando", () => {
    const html = renderMessage(
      assistant({
        status: "error",
        error: {
          code: "AI_CHAT_DAILY_LIMIT_REACHED",
          title: "Llegaste al límite de hoy",
          message: "Mañana puedes seguir la conversación donde la dejaste.",
          isRetryable: false,
        },
      }),
      () => {}
    )

    assert.match(html, /Llegaste al límite de hoy/)
    assert.match(html, /Mañana puedes seguir/)
    assert.doesNotMatch(html, /Reintentar/)
  })

  it("usa el aviso por defecto cuando el fallo no trae detalle ni reintento", () => {
    const html = renderMessage(assistant({ status: "error" }))

    assert.match(html, /No se pudo completar la respuesta/)
    assert.match(html, /El agente no terminó de responder\./)
    assert.doesNotMatch(html, /Reintentar/)
  })

  it("pinta la tarjeta para decidir el dato que el agente propone", () => {
    const html = renderMessage(
      assistant({
        content: "Puedo recordarlo si quieres.",
        memoryProposal: { id: "memory-1", content: "El café va en Comida" },
      })
    )

    assert.match(html, /Dato para recordar/)
    assert.match(html, /El café va en Comida/)
    assert.match(html, /Guardar/)
    assert.match(html, /Descartar/)
  })
})
