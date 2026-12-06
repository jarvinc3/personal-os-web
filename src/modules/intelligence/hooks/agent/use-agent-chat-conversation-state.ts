"use client"

import {
  useAgentConversation,
  useLatestAgentConversation,
} from "@/src/modules/intelligence/hooks/agent/use-agent-chat"
import { resolveActiveConversation } from "@/src/modules/intelligence/lib/agent/agent-chat-conversation"
import type { AgentInvocationContext } from "@/src/modules/intelligence/types/agent-chat.types"

type AgentChatConversationStateOptions = {
  conversationId: string | null
  newChat: boolean
  initialContext: AgentInvocationContext
}

/** Conversación abierta y, si no hay ninguna, la última del usuario. */
export function useAgentChatConversationState({
  conversationId,
  newChat,
  initialContext,
}: AgentChatConversationStateOptions) {
  const conversationQuery = useAgentConversation(conversationId)
  const latestQuery = useLatestAgentConversation(
    initialContext,
    !conversationId && !newChat
  )
  const activeConversation = resolveActiveConversation({
    conversationId,
    newChat,
    detail: conversationQuery.data,
    latest: latestQuery.data?.conversation,
  })

  return {
    conversationQuery,
    latestQuery,
    activeConversation,
    activeConversationId: activeConversation?.id ?? null,
  }
}
