"use client"

import {
  useEffect,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react"

import {
  shouldHydrateConversation,
  toChatUiMessages,
} from "@/src/modules/intelligence/lib/agent/agent-chat-conversation"
import type {
  AgentChatUiMessage,
  AgentConversationDetail,
} from "@/src/modules/intelligence/types/agent-chat.types"

type AgentChatHydrationOptions = {
  activeConversation: AgentConversationDetail | null
  pending: boolean
  loadedIdRef: RefObject<string | null>
  hasLocalTurnRef: RefObject<boolean>
  setMessages: Dispatch<SetStateAction<AgentChatUiMessage[]>>
  setContextEnabled: (enabled: boolean) => void
  setNewChat: (newChat: boolean) => void
}

/** Carga la conversación activa una sola vez, salvo que un turno propio mande. */
export function useAgentChatHydration({
  activeConversation,
  pending,
  loadedIdRef,
  hasLocalTurnRef,
  setMessages,
  setContextEnabled,
  setNewChat,
}: AgentChatHydrationOptions): void {
  useEffect(() => {
    if (!activeConversation) {
      return
    }
    if (
      !shouldHydrateConversation({
        activeConversationId: activeConversation.id,
        loadedConversationId: loadedIdRef.current,
        pending,
        hasLocalTurn: hasLocalTurnRef.current,
      })
    ) {
      return
    }
    loadedIdRef.current = activeConversation.id
    setMessages(toChatUiMessages(activeConversation.messages))
    setContextEnabled(Boolean(activeConversation.context))
    setNewChat(false)
  }, [
    activeConversation,
    hasLocalTurnRef,
    loadedIdRef,
    pending,
    setContextEnabled,
    setMessages,
    setNewChat,
  ])
}
