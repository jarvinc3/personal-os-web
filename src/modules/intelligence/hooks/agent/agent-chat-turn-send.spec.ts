import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { applyAgentStreamEvent } from "@/src/modules/intelligence/hooks/agent/agent-chat-turn-send"
import type {
  AgentChatUiMessage,
  AgentStreamEvent,
} from "@/src/modules/intelligence/types/agent-chat.types"

const ASSISTANT_ID = "assistant-1"

function buildMessage(
  overrides: Partial<AgentChatUiMessage> = {}
): AgentChatUiMessage {
  return {
    id: ASSISTANT_ID,
    role: "assistant",
    content: "",
    status: "streaming",
    ...overrides,
  }
}

function createHarness(initial: AgentChatUiMessage = buildMessage()) {
  let messages: AgentChatUiMessage[] = [initial]
  const pendingStatuses: string[] = []

  return {
    get messages() {
      return messages
    },
    get pendingStatuses() {
      return pendingStatuses
    },
    handlers: {
      assistantId: ASSISTANT_ID,
      updateAssistant: (id: string, update: Partial<AgentChatUiMessage>) => {
        messages = messages.map((message) =>
          message.id === id ? { ...message, ...update } : message
        )
      },
      setMessages: (
        update:
          | AgentChatUiMessage[]
          | ((current: AgentChatUiMessage[]) => AgentChatUiMessage[])
      ) => {
        messages = typeof update === "function" ? update(messages) : update
      },
      setPendingStatus: (status: string) => {
        pendingStatuses.push(status)
      },
    },
  }
}

function assistantAfter(event: AgentStreamEvent): AgentChatUiMessage {
  const harness = createHarness()
  applyAgentStreamEvent(event, harness.handlers)
  return harness.messages[0]!
}

describe("applyAgentStreamEvent", () => {
  it("anuncia el estado del turno", () => {
    const harness = createHarness()

    applyAgentStreamEvent(
      { type: "status", message: "Leyendo" },
      harness.handlers
    )

    assert.deepEqual(harness.pendingStatuses, ["Leyendo"])
    assert.equal(harness.messages[0]?.content, "")
  })

  it("suma el texto que transmite el agente", () => {
    const harness = createHarness()

    applyAgentStreamEvent({ type: "chunk", content: "Hola" }, harness.handlers)
    applyAgentStreamEvent(
      { type: "chunk", content: " mundo" },
      harness.handlers
    )

    assert.equal(harness.messages[0]?.content, "Hola mundo")
    assert.equal(harness.messages[0]?.status, "streaming")
  })

  it("limpia el texto y las herramientas cuando el proveedor reinicia", () => {
    const message = assistantAfter({ type: "reset" })

    assert.equal(message.content, "")
    assert.deepEqual(message.tools, [])
  })

  it("abre una línea por herramienta y la cierra con su etiqueta final", () => {
    const harness = createHarness()

    applyAgentStreamEvent(
      {
        type: "tool_start",
        callId: "call-1",
        capabilityId: "finance_monthly_summary",
        effect: "READ",
        label: "Consultando presupuestos…",
      },
      harness.handlers
    )
    assert.deepEqual(harness.messages[0]?.tools, [
      {
        callId: "call-1",
        label: "Consultando presupuestos…",
        status: "running",
      },
    ])

    applyAgentStreamEvent(
      {
        type: "tool_end",
        callId: "call-1",
        capabilityId: "finance_monthly_summary",
        ok: true,
        label: "Consulté presupuestos",
        summary: "Resumen del mes",
      },
      harness.handlers
    )
    assert.deepEqual(harness.messages[0]?.tools, [
      {
        callId: "call-1",
        label: "Consulté presupuestos",
        status: "done",
      },
    ])
  })

  it("guarda el error y la acción de una herramienta que falla", () => {
    const message = assistantAfter({
      type: "tool_end",
      callId: "call-2",
      capabilityId: "finance_budget_update_limit",
      ok: false,
      label: "No pude aplicar el tope",
      summary: "Tope de Comida",
      actionId: "action-2",
    })

    assert.deepEqual(message.tools, [
      {
        callId: "call-2",
        label: "No pude aplicar el tope",
        status: "error",
        actionId: "action-2",
      },
    ])
  })

  it("cierra el turno con la respuesta y sus acciones", () => {
    const message = assistantAfter({
      type: "done",
      conversationId: "conversation-1",
      answer: "Vas al 74 %.",
      provider: "openai",
      model: "gpt",
      actions: [],
    })

    assert.equal(message.content, "Vas al 74 %.")
    assert.equal(message.status, "done")
    assert.equal(message.provider, "openai")
    assert.equal(message.model, "gpt")
    assert.deepEqual(message.actions, [])
    assert.equal(message.error, undefined)
  })

  it("guarda la pregunta que termina el turno", () => {
    const message = assistantAfter({
      type: "question",
      id: "question-1",
      prompt: "¿De qué cuenta?",
      field: "accountId",
      kind: "entity",
      entityType: "account",
      options: [{ value: "account-1", label: "Efectivo" }],
      allowFreeText: false,
      status: "PENDING",
    })

    assert.equal(message.question?.id, "question-1")
    assert.equal(message.question?.prompt, "¿De qué cuenta?")
    assert.equal(message.question?.status, "PENDING")
    assert.deepEqual(message.question?.options, [
      { value: "account-1", label: "Efectivo" },
    ])
  })

  it("el cierre del turno repite la pregunta pendiente", () => {
    const message = assistantAfter({
      type: "done",
      conversationId: "conversation-1",
      answer: "",
      provider: "openai",
      model: "gpt",
      question: {
        id: "question-1",
        prompt: "¿Cuánto fue?",
        field: "amount",
        kind: "amount",
        allowFreeText: true,
        options: [],
        status: "PENDING",
      },
    })

    assert.equal(message.question?.prompt, "¿Cuánto fue?")
    assert.equal(message.question?.allowFreeText, true)
  })

  it("un reinicio del proveedor borra la pregunta anterior", () => {
    const harness = createHarness(
      buildMessage({
        question: {
          id: "question-1",
          prompt: "¿De qué cuenta?",
          field: "accountId",
          kind: "entity",
          entityType: "account",
          options: [],
          allowFreeText: false,
          status: "PENDING",
          answer: null,
        },
      })
    )

    applyAgentStreamEvent({ type: "reset" }, harness.handlers)

    assert.equal(harness.messages[0]?.question, undefined)
  })

  it("ignora el evento de error: lo explica el turno", () => {
    const message = assistantAfter({
      type: "error",
      message: "Falló el proveedor",
      code: "STREAM_EVENT_ERROR",
    })

    assert.equal(message.status, "streaming")
  })
})
