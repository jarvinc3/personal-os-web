"use client"

import {
  useCallback,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react"

import { useAgentChatHydration } from "@/src/modules/intelligence/hooks/agent/use-agent-chat-hydration"
import { useAgentChatTurn } from "@/src/modules/intelligence/hooks/agent/use-agent-chat-turn"
import type {
  AgentChatUiMessage,
  AgentConversationDetail,
} from "@/src/modules/intelligence/types/agent-chat.types"

type AgentChatTurnsOptions = {
  activeConversationId: string | null
  pendingConversationId: string | null
  activeConversation: AgentConversationDetail | null
  loadedIdRef: RefObject<string | null>
  hasLocalTurnRef: RefObject<boolean>
  setMessages: Dispatch<SetStateAction<AgentChatUiMessage[]>>
  updateAssistant: (
    assistantId: string,
    update: Partial<AgentChatUiMessage>
  ) => void
  setPendingConversationId: (conversationId: string | null) => void
  setContextEnabled: (enabled: boolean) => void
  setNewChat: (newChat: boolean) => void
  onSelectConversation: (conversationId: string) => void
}

/** Turno en curso y carga de la conversación activa en el hilo. */
export function useAgentChatTurns({
  activeConversationId,
  pendingConversationId,
  activeConversation,
  loadedIdRef,
  hasLocalTurnRef,
  setMessages,
  updateAssistant,
  setPendingConversationId,
  setContextEnabled,
  setNewChat,
  onSelectConversation,
}: AgentChatTurnsOptions) {
  const handleConversationCreated = useCallback(
    (createdConversationId: string) => {
      setPendingConversationId(createdConversationId)
      loadedIdRef.current = createdConversationId
      onSelectConversation(createdConversationId)
    },
    [loadedIdRef, onSelectConversation, setPendingConversationId]
  )

  const handleTurnStarted = useCallback(() => {
    hasLocalTurnRef.current = true
  }, [hasLocalTurnRef])

  const turn = useAgentChatTurn({
    activeConversationId,
    pendingConversationId,
    onConversationCreated: handleConversationCreated,
    onTurnStarted: handleTurnStarted,
    setMessages,
    updateAssistant,
  })

  useAgentChatHydration({
    activeConversation,
    pending: turn.pending,
    loadedIdRef,
    hasLocalTurnRef,
    setMessages,
    setContextEnabled,
    setNewChat,
  })

  return turn
}
