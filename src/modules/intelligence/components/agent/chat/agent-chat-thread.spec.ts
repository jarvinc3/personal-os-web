import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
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
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(AgentChatThread, {
        messages: [],
        contextLabel: "Finanzas · Movimientos",
        isLoading: false,
        hasLoadError: false,
        pending: false,
        onAnswerQuestion: () => {},
        onRetryLoad: () => {},
        onRetryTurn: () => {},
        retryAssistantId: null,
        onClose: () => {},
        pullToClose: false,
        ...props,
      })
    )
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

  it("deja reintentar solo el turno que falló", () => {
    const html = renderThread({
      messages: [
        {
          id: "assistant-7",
          role: "assistant",
          content: "",
          status: "error",
          error: {
            code: "AI_PROVIDER_ERROR",
            title: "El agente no respondió",
            message: "Vuelve a intentarlo en un momento.",
            isRetryable: true,
          },
        },
      ],
      retryAssistantId: "assistant-7",
    })

    assert.match(html, /El agente no respondió/)
    assert.match(html, /Reintentar/)
  })

  it("deja responder solo la última pregunta pendiente del hilo", () => {
    const question = (id: string) => ({
      id,
      prompt: `Pregunta ${id}`,
      field: "accountId",
      kind: "choice" as const,
      entityType: null,
      options: [{ value: "si", label: "Sí" }],
      allowFreeText: false,
      status: "PENDING" as const,
      answer: null,
    })
    const html = renderThread({
      messages: [
        {
          id: "assistant-1",
          role: "assistant",
          content: "",
          status: "done",
          question: question("question-1"),
        },
        {
          id: "user-2",
          role: "user",
          content: "Mejor después",
          status: "done",
        },
        {
          id: "assistant-3",
          role: "assistant",
          content: "",
          status: "done",
          question: question("question-2"),
        },
      ],
    })

    assert.match(html, /Pregunta question-1/)
    assert.match(html, /La pregunta ya no está vigente/)
    assert.match(html, /Pregunta question-2/)
    assert.match(html, /Responder/)
  })

  it("muestra el pie cuando la pantalla lo necesita", () => {
    const html = renderThread({
      messages: MESSAGES,
      footer: createElement("p", null, "Compositor"),
    })

    assert.match(html, /Compositor/)
  })
})
