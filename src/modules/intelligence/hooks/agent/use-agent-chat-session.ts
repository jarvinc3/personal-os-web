"use client"

import { useState } from "react"

import { useAgentChatConversationState } from "@/src/modules/intelligence/hooks/agent/use-agent-chat-conversation-state"
import { useAgentChatMessageState } from "@/src/modules/intelligence/hooks/agent/use-agent-chat-message-state"
import { useAgentChatReset } from "@/src/modules/intelligence/hooks/agent/use-agent-chat-reset"
import { useAgentChatSend } from "@/src/modules/intelligence/hooks/agent/use-agent-chat-send"
import { useAgentChatSuggestions } from "@/src/modules/intelligence/hooks/agent/use-agent-chat-suggestions"
import { useAgentChatTurnState } from "@/src/modules/intelligence/hooks/agent/use-agent-chat-turn-state"
import { useAgentChatTurns } from "@/src/modules/intelligence/hooks/agent/use-agent-chat-turns"
import { agentContextLabel } from "@/src/modules/intelligence/lib/agent/agent-chat-context"
import type { AgentInvocationContext } from "@/src/modules/intelligence/types/agent-chat.types"

export type AgentChatSession = ReturnType<typeof useAgentChatSession>

export function useAgentChatSession({
  conversationId,
  initialContext,
  suggestionId,
  onSuggestionConsumed,
  onSelectConversation,
  onNewChat,
}: {
  conversationId: string | null
  initialContext: AgentInvocationContext
  suggestionId: string | null
  onSuggestionConsumed: () => void
  onSelectConversation: (conversationId: string) => void
  onNewChat: () => void
}) {
  const [newChat, setNewChat] = useState(false)
  const {
    conversationQuery,
    latestQuery,
    activeConversation,
    activeConversationId,
  } = useAgentChatConversationState({
    conversationId,
    newChat,
    initialContext,
  })
  const {
    pendingConversationId,
    setPendingConversationId,
    loadedIdRef,
    hasLocalTurnRef,
  } = useAgentChatTurnState()
  const { messages, setMessages, updateAssistant } = useAgentChatMessageState()
  const [draft, setDraft] = useState("")
  const [contextEnabled, setContextEnabled] = useState(true)

  const suggestionsState = useAgentChatSuggestions({
    initialContext,
    suggestionId,
    onSuggestionConsumed,
    draft,
    setDraft,
  })
  const { selectSuggestion, clearSelection, ...suggestionState } =
    suggestionsState

  const { pending, pendingStatus, retry, streamTurn, handleRetry, reset } =
    useAgentChatTurns({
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
    })

  const { handleSend, handleAnswerQuestion } = useAgentChatSend({
    draft,
    pending,
    context: contextEnabled ? initialContext : null,
    streamTurn,
    clearSelection,
    setDraft,
    setMessages,
  })

  const { handleNewChat, handleSelectConversation } = useAgentChatReset({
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
  })

  const isLoading =
    messages.length === 0 &&
    (conversationId
      ? conversationQuery.isLoading
      : !newChat && latestQuery.isLoading)

  return {
    activeConversation,
    activeConversationId,
    conversationQuery,
    latestQuery,
    isLoading,
    messages,
    draft,
    setDraft,
    pending,
    pendingStatus,
    retry,
    contextEnabled,
    setContextEnabled,
    contextLabel: contextEnabled
      ? agentContextLabel(initialContext)
      : "Sin contexto",
    ...suggestionState,
    handleSend,
    handleAnswerQuestion,
    handleRetry,
    handleNewChat,
    handleSelectConversation,
    handleSelectSuggestion: selectSuggestion,
  }
}
