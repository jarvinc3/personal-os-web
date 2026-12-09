import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  resolveActiveConversation,
  shouldHydrateConversation,
  toChatUiMessages,
} from "./agent-chat-conversation.ts"
import type { AgentConversationDetail } from "@/src/modules/intelligence/types/agent-chat.types.ts"

function conversation(id: string): AgentConversationDetail {
  return {
    id,
    title: id,
    context: null,
    messages: [],
    createdAt: "2026-12-02T00:00:00.000Z",
    updatedAt: "2026-12-02T00:00:00.000Z",
  }
}

describe("resolveActiveConversation", () => {
  it("ignores the cached latest conversation while a new chat is active", () => {
    const latest = conversation("old")

    assert.equal(
      resolveActiveConversation({
        conversationId: null,
        newChat: true,
        detail: null,
        latest,
      }),
      null
    )
  })

  it("uses the latest conversation when there is no id and no new chat", () => {
    const latest = conversation("latest")

    assert.equal(
      resolveActiveConversation({
        conversationId: null,
        newChat: false,
        detail: null,
        latest,
      }),
      latest
    )
  })

  it("ignores latest when a conversation id is already open", () => {
    assert.equal(
      resolveActiveConversation({
        conversationId: "open",
        newChat: false,
        detail: null,
        latest: conversation("latest"),
      }),
      null
    )
  })

  it("prefiere la conversación que ya está cargada", () => {
    const detail = conversation("open")

    assert.equal(
      resolveActiveConversation({
        conversationId: "open",
        newChat: false,
        detail,
        latest: conversation("latest"),
      }),
      detail
    )
  })
})

describe("shouldHydrateConversation", () => {
  it("hydrates only when another conversation finished loading", () => {
    assert.equal(
      shouldHydrateConversation({
        activeConversationId: "new",
        loadedConversationId: "old",
        pending: false,
        hasLocalTurn: false,
      }),
      true
    )
  })

  it("does not hydrate while the turn is still pending", () => {
    assert.equal(
      shouldHydrateConversation({
        activeConversationId: "new",
        loadedConversationId: "old",
        pending: true,
        hasLocalTurn: true,
      }),
      false
    )
  })

  it("does not overwrite the messages of a local turn", () => {
    assert.equal(
      shouldHydrateConversation({
        activeConversationId: "new",
        loadedConversationId: "old",
        pending: false,
        hasLocalTurn: true,
      }),
      false
    )
  })

  it("does not hydrate the same conversation twice", () => {
    assert.equal(
      shouldHydrateConversation({
        activeConversationId: "same",
        loadedConversationId: "same",
        pending: false,
        hasLocalTurn: false,
      }),
      false
    )
  })
})

describe("toChatUiMessages", () => {
  it("cuelga las acciones del mensaje del asistente que las propuso", () => {
    const messages = toChatUiMessages([
      {
        role: "user",
        content: "¿Cómo voy con Alimentación?",
        createdAt: "2026-12-02T21:57:10.000Z",
      },
      {
        role: "assistant",
        content: "Vas al 117 %.",
        createdAt: "2026-12-02T21:57:20.000Z",
        actions: [
          {
            id: "action-1",
            actionType: "finance_budget_update_limit",
            targetModule: "finance",
            policy: "CONFIRM_REQUIRED",
            status: "SUCCESS",
            outcome: "EXECUTED",
            payload: {
              budgetId: "budget-1",
              categoryName: "Alimentación",
              currency: "DOP",
              spentAmount: "7605.00",
              currentLimit: "6500.00",
              proposedLimit: "8000.00",
              periodStart: "2026-12-01",
              periodEnd: "2026-12-31",
              reason: "Con 8000.00 saldrías de la alerta.",
            },
            result: { ok: true, data: { budgetId: "budget-1" } },
            createdAt: "2026-12-02T21:57:12.000Z",
          },
        ],
      },
    ])

    assert.equal(messages.length, 2)
    assert.equal(messages[0]?.actions, undefined)
    assert.equal(messages[1]?.actions?.length, 1)
    assert.equal(messages[1]?.actions?.[0]?.categoryName, "Alimentación")
    assert.equal(messages[1]?.actions?.[0]?.state, "applied")
    assert.equal(messages[1]?.actions?.[0]?.proposedLimit, "8000.00")
  })

  it("deja el historial sin acciones cuando el back no las manda", () => {
    const messages = toChatUiMessages([
      {
        role: "assistant",
        content: "Sin propuestas.",
        createdAt: "2026-12-02T21:57:20.000Z",
      },
    ])

    assert.equal(messages.length, 1)
    assert.equal(messages[0]?.status, "done")
    assert.equal(messages[0]?.actions, undefined)
  })

  it("devuelve las herramientas del turno en su estado final", () => {
    const messages = toChatUiMessages([
      {
        role: "assistant",
        content: "Consulté tus presupuestos.",
        createdAt: "2026-12-02T21:57:20.000Z",
        toolCalls: [
          {
            callId: "call-1",
            capabilityId: "finance_monthly_summary",
            effect: "READ",
            label: "Consulté presupuestos de diciembre",
            ok: true,
          },
          {
            callId: "call-2",
            capabilityId: "finance_budget_update_limit",
            effect: "WRITE",
            label: "No pude aplicar el tope",
            ok: false,
            actionId: "action-2",
          },
        ],
      },
    ])

    assert.deepEqual(messages[0]?.tools, [
      {
        callId: "call-1",
        label: "Consulté presupuestos de diciembre",
        status: "done",
      },
      {
        callId: "call-2",
        label: "No pude aplicar el tope",
        status: "error",
        actionId: "action-2",
      },
    ])
  })

  it("no pinta los mensajes que no son del usuario ni del agente", () => {
    const messages = toChatUiMessages([
      {
        role: "system",
        content: "Contexto interno.",
        createdAt: "2026-12-02T21:57:20.000Z",
      },
      {
        role: "user",
        content: "Hola",
        createdAt: "2026-12-02T21:57:30.000Z",
      },
    ])

    assert.equal(messages.length, 1)
    assert.equal(messages[0]?.content, "Hola")
  })

  it("devuelve la pregunta del turno con su estado", () => {
    const messages = toChatUiMessages([
      {
        role: "assistant",
        content: "",
        createdAt: "2026-12-02T21:57:20.000Z",
        question: {
          id: "question-1",
          prompt: "¿De qué cuenta?",
          field: "accountId",
          kind: "entity",
          entityType: "account",
          options: [{ value: "account-1", label: "Efectivo" }],
          allowFreeText: false,
          status: "ANSWERED",
          answer: "account-1",
        },
      },
    ])

    assert.equal(messages[0]?.question?.id, "question-1")
    assert.equal(messages[0]?.question?.status, "ANSWERED")
    assert.equal(messages[0]?.question?.answer, "account-1")
    assert.equal(messages[0]?.question?.entityType, "account")
  })
})
