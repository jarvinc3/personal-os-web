"use client"

import {
  useCreateAgentConversation,
  useSendAgentMessage,
} from "@/src/modules/intelligence/hooks/agent/use-agent-chat"
import { budgetActionsFromAnswer } from "@/src/modules/intelligence/lib/agent/agent-actions"
import { upsertAgentToolLine } from "@/src/modules/intelligence/lib/agent/agent-chat-tools"
import { agentChatErrorLogLine } from "@/src/modules/intelligence/lib/agent/agent-chat-errors"
import { readAgentChatQuestion } from "@/src/modules/intelligence/lib/agent/questions/agent-questions"
import {
  actionsFromAnswer,
  AgentStreamError,
} from "@/src/modules/intelligence/lib/agent/agent-chat-stream"
import type {
  AgentChatUiMessage,
  AgentInvocationContext,
  AgentStreamEvent,
} from "@/src/modules/intelligence/types/agent-chat.types"
import type { Dispatch, SetStateAction } from "react"

export type AgentChatTurnInput = {
  text: string
  clientMessageId: string
  assistantId: string
  context: AgentInvocationContext | null
  /** Pregunta que responde este mensaje; el back la consume antes del turno. */
  answerToQuestionId?: string
}

export type AgentStreamEventHandlers = {
  assistantId: string
  updateAssistant: (id: string, update: Partial<AgentChatUiMessage>) => void
  setMessages: Dispatch<SetStateAction<AgentChatUiMessage[]>>
  setPendingStatus: (status: string) => void
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError"
}

function isRecoverableCut(error: unknown): boolean {
  return error instanceof AgentStreamError && error.code === "STREAM_INCOMPLETE"
}

export function logAgentChatFailure(error: unknown) {
  if (process.env.NODE_ENV !== "development") {
    return
  }
  console.warn(`[agente] ${agentChatErrorLogLine(error)}`)
}

/** Pinta un evento del stream en el mensaje del asistente. */
export function applyAgentStreamEvent(
  event: AgentStreamEvent,
  handlers: AgentStreamEventHandlers
) {
  switch (event.type) {
    case "start":
      return
    case "status":
      handlers.setPendingStatus(event.message)
      return
    case "reset":
      handlers.updateAssistant(handlers.assistantId, {
        content: "",
        tools: [],
        question: undefined,
      })
      return
    case "tool_start":
      handlers.setMessages((current) =>
        current.map((message) =>
          message.id === handlers.assistantId
            ? {
                ...message,
                tools: upsertAgentToolLine(message.tools, {
                  callId: event.callId,
                  label: event.label,
                  status: "running",
                }),
              }
            : message
        )
      )
      return
    case "tool_end":
      handlers.setMessages((current) =>
        current.map((message) =>
          message.id === handlers.assistantId
            ? {
                ...message,
                tools: upsertAgentToolLine(message.tools, {
                  callId: event.callId,
                  label: event.label,
                  status: event.ok ? "done" : "error",
                  ...(event.actionId ? { actionId: event.actionId } : {}),
                }),
              }
            : message
        )
      )
      return
    case "chunk":
      handlers.setMessages((current) =>
        current.map((message) =>
          message.id === handlers.assistantId
            ? {
                ...message,
                content: message.content + event.content,
                status: "streaming",
              }
            : message
        )
      )
      return
    case "question":
      handlers.updateAssistant(handlers.assistantId, {
        question: readAgentChatQuestion(event),
      })
      return
    case "done":
      handlers.updateAssistant(handlers.assistantId, {
        content: event.answer,
        status: "done",
        provider: event.provider,
        model: event.model,
        actions: budgetActionsFromAnswer(actionsFromAnswer(event)),
        ...(event.memoryProposal
          ? { memoryProposal: event.memoryProposal }
          : {}),
        ...(event.question
          ? { question: readAgentChatQuestion(event.question) }
          : {}),
        error: undefined,
      })
      return
    case "error":
      return
    default: {
      const unhandled: never = event
      throw new Error(`Evento de stream no manejado: ${String(unhandled)}`)
    }
  }
}

export type AgentTurnSendContext = {
  conversationId: string | null
  pendingConversationId: string | null
  turn: AgentChatTurnInput
  controller: AbortController
  createConversation: ReturnType<typeof useCreateAgentConversation>
  sendMessage: ReturnType<typeof useSendAgentMessage>
  onConversationCreated: (conversationId: string) => void
  streamHandlers: AgentStreamEventHandlers
}

/**
 * Envía el turno y, si el stream se corta sin `done`, lo reintenta una vez con
 * el mismo `clientMessageId`. Un abort del usuario termina en silencio; un fallo
 * definitivo se propaga al llamador.
 */
export async function sendAgentTurnWithRecovery({
  conversationId,
  pendingConversationId,
  turn,
  controller,
  createConversation,
  sendMessage,
  onConversationCreated,
  streamHandlers,
}: AgentTurnSendContext): Promise<void> {
  let conversation = conversationId ?? pendingConversationId
  let recovered = false

  async function sendOnce(): Promise<void> {
    if (!conversation) {
      const created = await createConversation.mutateAsync(turn.context)
      conversation = created.id
      onConversationCreated(created.id)
    }
    if (!conversation) {
      throw new Error("La conversación no se pudo crear")
    }
    await sendMessage.mutateAsync({
      conversationId: conversation,
      content: turn.text,
      clientMessageId: turn.clientMessageId,
      context: turn.context,
      answerToQuestionId: turn.answerToQuestionId,
      signal: controller.signal,
      onEvent: (event) => applyAgentStreamEvent(event, streamHandlers),
    })
  }

  try {
    await sendOnce()
  } catch (error) {
    if (isAbortError(error) || controller.signal.aborted) {
      return
    }
    if (!isRecoverableCut(error) || recovered) {
      throw error
    }
    recovered = true
    logAgentChatFailure(error)
    streamHandlers.updateAssistant(turn.assistantId, {
      content: "",
      status: "streaming",
      tools: [],
    })
    streamHandlers.setPendingStatus("Recuperando la respuesta…")
    try {
      await sendOnce()
    } catch (recoveryError) {
      if (isAbortError(recoveryError) || controller.signal.aborted) {
        return
      }
      throw recoveryError
    }
  }
}
