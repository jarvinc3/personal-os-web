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
} from "@/src/modules/intelligence/hooks/agent/use-agent-chat"
import {
  logAgentChatFailure,
  sendAgentTurnWithRecovery,
  type AgentChatTurnInput,
} from "@/src/modules/intelligence/hooks/agent/agent-chat-turn-send"
import { describeAgentChatError } from "@/src/modules/intelligence/lib/agent/agent-chat-errors"
import type { AgentChatUiMessage } from "@/src/modules/intelligence/types/agent-chat.types"

export type { AgentChatTurnInput }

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
      try {
        await sendAgentTurnWithRecovery({
          conversationId: activeConversationId,
          pendingConversationId,
          turn,
          controller,
          createConversation,
          sendMessage,
          onConversationCreated,
          streamHandlers: {
            assistantId: turn.assistantId,
            updateAssistant,
            setMessages,
            setPendingStatus,
          },
        })
        setPendingStatus(null)
      } catch (error) {
        logAgentChatFailure(error)
        updateAssistant(turn.assistantId, {
          status: "error",
          error: describeAgentChatError(error),
        })
        setRetry(turn)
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
      tools: [],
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
