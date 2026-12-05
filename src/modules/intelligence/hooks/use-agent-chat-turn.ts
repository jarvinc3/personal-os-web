"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react"

import {
  useCreateAgentConversation,
  useSendAgentMessage,
} from "@/src/modules/intelligence/hooks/use-agent-chat"
import { budgetActionsFromAnswer } from "@/src/modules/intelligence/lib/agent/agent-actions"
import {
  agentChatErrorLogLine,
  describeAgentChatError,
} from "@/src/modules/intelligence/lib/agent/agent-chat-errors"
import {
  actionsFromAnswer,
  AgentStreamError,
} from "@/src/modules/intelligence/lib/agent/agent-chat-stream"
import type {
  AgentChatUiMessage,
  AgentInvocationContext,
  AgentStreamEvent,
} from "@/src/modules/intelligence/types/agent-chat.types"

export type AgentChatTurnInput = {
  text: string
  clientMessageId: string
  assistantId: string
  context: AgentInvocationContext | null
}

type AgentStreamEventHandlers = {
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

function logAgentChatFailure(error: unknown) {
  if (process.env.NODE_ENV !== "development") {
    return
  }
  console.warn(`[agente] ${agentChatErrorLogLine(error)}`)
}

function applyAgentStreamEvent(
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
      handlers.updateAssistant(handlers.assistantId, { content: "" })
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
    case "done":
      handlers.updateAssistant(handlers.assistantId, {
        content: event.answer,
        status: "done",
        provider: event.provider,
        model: event.model,
        actions: budgetActionsFromAnswer(actionsFromAnswer(event)),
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

type UseAgentChatTurnOptions = {
  activeConversationId: string | null
  pendingConversationId: string | null
  onConversationCreated: (conversationId: string) => void
  onTurnStarted: () => void
  setMessages: Dispatch<SetStateAction<AgentChatUiMessage[]>>
  updateAssistant: (id: string, update: Partial<AgentChatUiMessage>) => void
}

/**
 * Envía un turno y sostiene su stream: crea la conversación si hace falta,
 * pinta los eventos y recupera una vez un corte sin `done` con el mismo
 * `clientMessageId`. La conversación y los mensajes viven en la sesión; aquí
 * solo vive el estado del turno.
 */
export function useAgentChatTurn({
  activeConversationId,
  pendingConversationId,
  onConversationCreated,
  onTurnStarted,
  setMessages,
  updateAssistant,
}: UseAgentChatTurnOptions) {
  const createConversation = useCreateAgentConversation()
  const sendMessage = useSendAgentMessage()
  const [pending, setPending] = useState(false)
  const [pendingStatus, setPendingStatus] = useState<string | null>(null)
  const [retry, setRetry] = useState<AgentChatTurnInput | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  const streamTurn = useCallback(
    async (turn: AgentChatTurnInput) => {
      onTurnStarted()
      const controller = new AbortController()
      abortRef.current?.abort()
      abortRef.current = controller
      setPending(true)
      setPendingStatus("Pensando…")
      setRetry(null)
      let conversation = activeConversationId ?? pendingConversationId
      let recovered = false

      const sendOnce = async () => {
        if (!conversation) {
          const created = await createConversation.mutateAsync(turn.context)
          conversation = created.id
          onConversationCreated(created.id)
        }
        const targetConversationId = conversation
        if (!targetConversationId) {
          throw new Error("La conversación no se pudo crear")
        }
        return sendMessage.mutateAsync({
          conversationId: targetConversationId,
          content: turn.text,
          clientMessageId: turn.clientMessageId,
          context: turn.context,
          signal: controller.signal,
          onEvent: (event) =>
            applyAgentStreamEvent(event, {
              assistantId: turn.assistantId,
              updateAssistant,
              setMessages,
              setPendingStatus,
            }),
        })
      }

      const fail = (error: unknown) => {
        logAgentChatFailure(error)
        updateAssistant(turn.assistantId, {
          status: "error",
          error: describeAgentChatError(error),
        })
        setRetry(turn)
      }

      try {
        try {
          await sendOnce()
        } catch (error) {
          if (isAbortError(error) || controller.signal.aborted) {
            return
          }
          if (!isRecoverableCut(error) || recovered) {
            fail(error)
            return
          }
          recovered = true
          logAgentChatFailure(error)
          updateAssistant(turn.assistantId, {
            content: "",
            status: "streaming",
          })
          setPendingStatus("Recuperando la respuesta…")
          try {
            await sendOnce()
          } catch (recoveryError) {
            if (isAbortError(recoveryError) || controller.signal.aborted) {
              return
            }
            fail(recoveryError)
            return
          }
        }
        setPendingStatus(null)
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null
        }
        setPending(false)
        setPendingStatus(null)
      }
    },
    [
      activeConversationId,
      createConversation,
      onConversationCreated,
      onTurnStarted,
      pendingConversationId,
      sendMessage,
      setMessages,
      updateAssistant,
    ]
  )

  const handleRetry = useCallback(() => {
    if (!retry || pending) {
      return
    }
    updateAssistant(retry.assistantId, {
      content: "",
      status: "streaming",
      error: undefined,
    })
    void streamTurn(retry)
  }, [pending, retry, streamTurn, updateAssistant])

  const reset = useCallback(() => {
    abortRef.current?.abort()
    setPending(false)
    setPendingStatus(null)
    setRetry(null)
  }, [])

  return { pending, pendingStatus, retry, streamTurn, handleRetry, reset }
}
