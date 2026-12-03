"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import {
  useAgentConversation,
  useLatestAgentConversation,
} from "@/src/modules/intelligence/hooks/use-agent-chat"
import { useAgentChatHistoryActions } from "@/src/modules/intelligence/hooks/use-agent-chat-history-actions"
import { useAgentChatSuggestions } from "@/src/modules/intelligence/hooks/use-agent-chat-suggestions"
import { useAgentChatTurn } from "@/src/modules/intelligence/hooks/use-agent-chat-turn"
import { agentContextLabel } from "@/src/modules/intelligence/lib/agent-chat-context"
import {
  resolveActiveConversation,
  shouldHydrateConversation,
} from "@/src/modules/intelligence/lib/agent-chat-conversation"
import type {
  AgentChatUiMessage,
  AgentConversationDetail,
  AgentConversationSummary,
  AgentInvocationContext,
} from "@/src/modules/intelligence/types/agent-chat.types"
function lastAssistantMessageId(
  messages: readonly AgentChatUiMessage[]
): string | null {
  return (
    messages.findLast((message) => message.role === "assistant")?.id ?? null
  )
}

function toUiMessages(
  messages: AgentConversationDetail["messages"]
): AgentChatUiMessage[] {
  return messages.flatMap((message, index) => {
    if (message.role !== "user" && message.role !== "assistant") {
      return []
    }
    return [
      {
        id: `${message.role}-${index}-${message.createdAt}`,
        role: message.role,
        content: message.content,
        status: "done" as const,
      },
    ]
  })
}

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
  const conversationQuery = useAgentConversation(conversationId)
  const [newChat, setNewChat] = useState(false)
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
  const activeConversationId = activeConversation?.id ?? null
  const [pendingConversationId, setPendingConversationId] = useState<
    string | null
  >(null)
  const [messages, setMessages] = useState<AgentChatUiMessage[]>([])
  const [draft, setDraft] = useState("")
  const [contextEnabled, setContextEnabled] = useState(true)
  const [historyAnchorId, setHistoryAnchorId] = useState<string | null>(null)
  const loadedIdRef = useRef<string | null>(null)
  const hasLocalTurnRef = useRef(false)

  const {
    suggestions,
    selectedSuggestionId,
    selectedSuggestion,
    dismissSuggestion,
    selectSuggestion,
    clearSelection,
  } = useAgentChatSuggestions({
    initialContext,
    suggestionId,
    onSuggestionConsumed,
    draft,
    setDraft,
  })

  const updateAssistant = useCallback(
    (assistantId: string, update: Partial<AgentChatUiMessage>) => {
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId ? { ...message, ...update } : message
        )
      )
    },
    []
  )

  const handleConversationCreated = useCallback(
    (createdConversationId: string) => {
      setPendingConversationId(createdConversationId)
      loadedIdRef.current = createdConversationId
      onSelectConversation(createdConversationId)
    },
    [onSelectConversation]
  )

  const handleTurnStarted = useCallback(() => {
    hasLocalTurnRef.current = true
  }, [])

  const { pending, pendingStatus, retry, streamTurn, handleRetry, reset } =
    useAgentChatTurn({
      activeConversationId,
      pendingConversationId,
      onConversationCreated: handleConversationCreated,
      onTurnStarted: handleTurnStarted,
      setMessages,
      updateAssistant,
    })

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
    const loadedMessages = toUiMessages(activeConversation.messages)
    setMessages(loadedMessages)
    setHistoryAnchorId(lastAssistantMessageId(loadedMessages))
    setContextEnabled(Boolean(activeConversation.context))
    setNewChat(false)
  }, [activeConversation, pending])

  const activeSendContext = contextEnabled ? initialContext : null

  const handleSend = useCallback(() => {
    const text = draft.trim()
    if (!text || pending) {
      return
    }
    const clientMessageId = crypto.randomUUID()
    const assistantId = `assistant-${clientMessageId}`
    setDraft("")
    clearSelection()
    setMessages((current) => [
      ...current,
      {
        id: `user-${clientMessageId}`,
        role: "user",
        content: text,
        status: "done",
      },
      {
        id: assistantId,
        role: "assistant",
        content: "",
        status: "streaming",
        clientMessageId,
      },
    ])
    void streamTurn({
      text,
      clientMessageId,
      assistantId,
      context: activeSendContext,
    })
  }, [activeSendContext, clearSelection, draft, pending, streamTurn])

  const resetToNewChat = useCallback(() => {
    reset()
    hasLocalTurnRef.current = false
    loadedIdRef.current = null
    setPendingConversationId(null)
    setMessages([])
    setHistoryAnchorId(null)
    setDraft("")
    setContextEnabled(true)
    clearSelection()
    setNewChat(true)
  }, [clearSelection, reset])

  const handleNewChat = useCallback(() => {
    resetToNewChat()
    onNewChat()
  }, [onNewChat, resetToNewChat])

  const handleSelectConversation = useCallback(
    (conversation: AgentConversationSummary) => {
      reset()
      hasLocalTurnRef.current = false
      loadedIdRef.current = null
      setPendingConversationId(null)
      setMessages([])
      setHistoryAnchorId(null)
      setNewChat(false)
      onSelectConversation(conversation.id)
    },
    [onSelectConversation, reset]
  )

  const messagesWithHistoryActions = useAgentChatHistoryActions({
    conversationId: activeConversationId,
    pending,
    messages,
    anchorMessageId: historyAnchorId,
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
    messages: messagesWithHistoryActions,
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
    suggestions,
    selectedSuggestionId,
    selectedSuggestion,
    dismissSuggestion,
    handleSend,
    handleRetry,
    handleNewChat,
    handleSelectConversation,
    handleSelectSuggestion: selectSuggestion,
  }
}
