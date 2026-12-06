"use client"

import { useCallback, type RefObject } from "react"

import type { AgentChatSession } from "@/src/modules/intelligence/hooks/agent/use-agent-chat-session"
import type { AgentConversationSummary } from "@/src/modules/intelligence/types/agent-chat.types"
import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"

type AgentChatOverlayActionsOptions = {
  session: AgentChatSession
  conversationId: string | null
  closeHistory: (open: boolean) => void
  inputRef: RefObject<HTMLTextAreaElement | null>
}

/** Acciones del overlay: cambiar de conversación, chat nuevo y sugerencias. */
export function useAgentChatOverlayActions({
  session,
  conversationId,
  closeHistory,
  inputRef,
}: AgentChatOverlayActionsOptions) {
  const handleSelectConversation = useCallback(
    (conversation: AgentConversationSummary) => {
      if (conversation.id === conversationId) {
        closeHistory(false)
        return
      }
      session.handleSelectConversation(conversation)
      closeHistory(false)
    },
    [closeHistory, conversationId, session]
  )

  const handleNewChat = useCallback(() => {
    session.handleNewChat()
    closeHistory(false)
  }, [closeHistory, session])

  const handleSelectSuggestion = useCallback(
    (suggestion: ViewSuggestion) => {
      session.handleSelectSuggestion(suggestion)
      inputRef.current?.focus()
    },
    [inputRef, session]
  )

  return { handleSelectConversation, handleNewChat, handleSelectSuggestion }
}
