"use client"

import {
  useCallback,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react"

import type {
  AgentChatUiMessage,
  AgentConversationSummary,
} from "@/src/modules/intelligence/types/agent-chat.types"

type AgentChatResetOptions = {
  reset: () => void
  loadedIdRef: RefObject<string | null>
  hasLocalTurnRef: RefObject<boolean>
  clearSelection: () => void
  onNewChat: () => void
  onSelectConversation: (conversationId: string) => void
  setPendingConversationId: (conversationId: string | null) => void
  setMessages: Dispatch<SetStateAction<AgentChatUiMessage[]>>
  setDraft: Dispatch<SetStateAction<string>>
  setContextEnabled: (enabled: boolean) => void
  setNewChat: (newChat: boolean) => void
}

/** Cambio de conversación y chat nuevo comparten la misma limpieza de estado. */
export function useAgentChatReset({
  reset,
  loadedIdRef,
  hasLocalTurnRef,
  clearSelection,
  onNewChat,
  onSelectConversation,
  setPendingConversationId,
  setMessages,
  setDraft,
  setContextEnabled,
  setNewChat,
}: AgentChatResetOptions) {
  const clearConversationState = useCallback(() => {
    reset()
    hasLocalTurnRef.current = false
    loadedIdRef.current = null
    setPendingConversationId(null)
    setMessages([])
  }, [
    hasLocalTurnRef,
    loadedIdRef,
    reset,
    setMessages,
    setPendingConversationId,
  ])

  const handleNewChat = useCallback(() => {
    clearConversationState()
    setDraft("")
    setContextEnabled(true)
    clearSelection()
    setNewChat(true)
    onNewChat()
  }, [
    clearConversationState,
    clearSelection,
    onNewChat,
    setContextEnabled,
    setDraft,
    setNewChat,
  ])

  const handleSelectConversation = useCallback(
    (conversation: AgentConversationSummary) => {
      clearConversationState()
      setNewChat(false)
      onSelectConversation(conversation.id)
    },
    [clearConversationState, onSelectConversation, setNewChat]
  )

  return { handleNewChat, handleSelectConversation }
}
