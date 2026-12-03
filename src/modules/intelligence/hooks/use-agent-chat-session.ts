"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import {
  useAgentConversation,
  useCreateAgentConversation,
  useLatestAgentConversation,
  useSendAgentMessage,
} from "@/src/modules/intelligence/hooks/use-agent-chat"
import { useAgentActions } from "@/src/modules/intelligence/hooks/use-agent-actions"
import {
  useDismissViewSuggestion,
  useViewSuggestions,
} from "@/src/modules/intelligence/hooks/use-view-suggestions"
import {
  budgetActionsFromAnswer,
  readAgentBudgetAction,
  type AgentBudgetActionView,
} from "@/src/modules/intelligence/lib/agent-actions"
import { agentContextLabel } from "@/src/modules/intelligence/lib/agent-chat-context"
import {
  agentChatErrorLogLine,
  describeAgentChatError,
} from "@/src/modules/intelligence/lib/agent-chat-errors"
import {
  actionsFromAnswer,
  AgentStreamError,
} from "@/src/modules/intelligence/lib/agent-chat-stream"
import { viewSuggestionScopeFromContext } from "@/src/modules/intelligence/lib/view-suggestions"
import type {
  AgentChatUiMessage,
  AgentConversationDetail,
  AgentConversationSummary,
  AgentInvocationContext,
} from "@/src/modules/intelligence/types/agent-chat.types"
import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"

const NO_VIEW_SUGGESTIONS: ViewSuggestion[] = []

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError"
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

function logAgentChatFailure(error: unknown) {
  if (process.env.NODE_ENV !== "development") {
    return
  }
  console.warn(`[agente] ${agentChatErrorLogLine(error)}`)
}

function isRecoverableCut(error: unknown): boolean {
  return error instanceof AgentStreamError && error.code === "STREAM_INCOMPLETE"
}

type RetryTurn = {
  text: string
  clientMessageId: string
  assistantId: string
  context: AgentInvocationContext | null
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
  const createConversation = useCreateAgentConversation()
  const sendMessage = useSendAgentMessage()
  const [newChat, setNewChat] = useState(false)
  const latestQuery = useLatestAgentConversation(
    initialContext,
    !conversationId && !newChat
  )
  const activeConversation =
    conversationQuery.data ??
    (conversationId ? null : (latestQuery.data?.conversation ?? null))
  const activeConversationId = activeConversation?.id ?? null
  const [pendingConversationId, setPendingConversationId] = useState<
    string | null
  >(null)
  const [messages, setMessages] = useState<AgentChatUiMessage[]>([])
  const [draft, setDraft] = useState("")
  const [pending, setPending] = useState(false)
  const [pendingStatus, setPendingStatus] = useState<string | null>(null)
  const [retry, setRetry] = useState<RetryTurn | null>(null)
  const [contextEnabled, setContextEnabled] = useState(true)
  const [selectedSuggestionId, setSelectedSuggestionId] = useState<
    string | null
  >(null)
  const abortRef = useRef<AbortController | null>(null)
  const loadedIdRef = useRef<string | null>(null)
  const consumedSuggestionRef = useRef<string | null>(null)

  const suggestionScope = useMemo(
    () => viewSuggestionScopeFromContext(initialContext),
    [initialContext]
  )
  const suggestionsQuery = useViewSuggestions(suggestionScope, true)
  const suggestions = suggestionsQuery.data?.suggestions ?? NO_VIEW_SUGGESTIONS
  const dismissSuggestion = useDismissViewSuggestion()
  const historyActions = useAgentActions(
    Boolean(activeConversationId) && !pending && messages.length > 0
  )

  useEffect(() => {
    if (!activeConversation || pending) {
      return
    }
    if (loadedIdRef.current === activeConversation.id) {
      return
    }
    loadedIdRef.current = activeConversation.id
    setMessages(toUiMessages(activeConversation.messages))
    setContextEnabled(Boolean(activeConversation.context))
    setNewChat(false)
  }, [activeConversation, pending])

  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  useEffect(() => {
    if (!suggestionId || consumedSuggestionRef.current === suggestionId) {
      return
    }
    if (suggestionsQuery.isPending) {
      return
    }
    const suggestion = suggestions.find((item) => item.id === suggestionId)
    if (suggestion) {
      // La sugerencia llega por la URL y se resuelve cuando carga la query.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDraft((current) =>
        current.trim().length > 0 ? current : suggestion.prompt
      )
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedSuggestionId(suggestion.id)
    }
    consumedSuggestionRef.current = suggestionId
    onSuggestionConsumed()
  }, [
    suggestionId,
    suggestions,
    suggestionsQuery.isPending,
    onSuggestionConsumed,
  ])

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

  const streamTurn = useCallback(
    async ({
      text,
      clientMessageId,
      assistantId,
      context,
    }: {
      text: string
      clientMessageId: string
      assistantId: string
      context: AgentInvocationContext | null
    }) => {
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
          const created = await createConversation.mutateAsync(context)
          conversation = created.id
          setPendingConversationId(created.id)
          loadedIdRef.current = created.id
          onSelectConversation(created.id)
        }
        const targetConversationId = conversation
        if (!targetConversationId) {
          throw new Error("La conversación no se pudo crear")
        }
        return sendMessage.mutateAsync({
          conversationId: targetConversationId,
          content: text,
          clientMessageId,
          context,
          signal: controller.signal,
          onEvent: (event) => {
            if (event.type === "status") {
              setPendingStatus(event.message)
              return
            }
            if (event.type === "reset") {
              updateAssistant(assistantId, { content: "" })
              return
            }
            if (event.type === "chunk") {
              setMessages((current) =>
                current.map((message) =>
                  message.id === assistantId
                    ? {
                        ...message,
                        content: message.content + event.content,
                        status: "streaming",
                      }
                    : message
                )
              )
              return
            }
            if (event.type === "done") {
              updateAssistant(assistantId, {
                content: event.answer,
                status: "done",
                provider: event.provider,
                model: event.model,
                actions: budgetActionsFromAnswer(actionsFromAnswer(event)),
                error: undefined,
              })
            }
          },
        })
      }

      const fail = (error: unknown) => {
        logAgentChatFailure(error)
        updateAssistant(assistantId, {
          status: "error",
          error: describeAgentChatError(error),
        })
        setRetry({ text, clientMessageId, assistantId, context })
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
          updateAssistant(assistantId, { content: "", status: "streaming" })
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
      pendingConversationId,
      onSelectConversation,
      sendMessage,
      updateAssistant,
    ]
  )

  const activeSendContext = contextEnabled ? initialContext : null

  const handleSend = useCallback(() => {
    const text = draft.trim()
    if (!text || pending) {
      return
    }
    const clientMessageId = crypto.randomUUID()
    const assistantId = `assistant-${clientMessageId}`
    setDraft("")
    setSelectedSuggestionId(null)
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
  }, [activeSendContext, draft, pending, streamTurn])

  const handleRetry = useCallback(() => {
    if (!retry || pending) {
      return
    }
    updateAssistant(retry.assistantId, {
      content: "",
      status: "streaming",
      error: undefined,
    })
    void streamTurn({
      text: retry.text,
      clientMessageId: retry.clientMessageId,
      assistantId: retry.assistantId,
      context: retry.context,
    })
  }, [pending, retry, streamTurn, updateAssistant])

  const resetToNewChat = useCallback(() => {
    abortRef.current?.abort()
    loadedIdRef.current = null
    setPendingConversationId(null)
    setMessages([])
    setDraft("")
    setRetry(null)
    setContextEnabled(true)
    setSelectedSuggestionId(null)
    setNewChat(true)
  }, [])

  const handleNewChat = useCallback(() => {
    const alreadyNew = !conversationId
    resetToNewChat()
    onNewChat()
    return alreadyNew
  }, [conversationId, onNewChat, resetToNewChat])

  const handleSelectConversation = useCallback(
    (conversation: AgentConversationSummary) => {
      abortRef.current?.abort()
      loadedIdRef.current = null
      setPendingConversationId(null)
      setMessages([])
      setNewChat(false)
      onSelectConversation(conversation.id)
    },
    [onSelectConversation]
  )

  const handleSelectSuggestion = useCallback((suggestion: ViewSuggestion) => {
    setDraft(suggestion.prompt)
    setSelectedSuggestionId(suggestion.id)
  }, [])

  const historyBudgetActions = useMemo<readonly AgentBudgetActionView[]>(() => {
    const actions = historyActions.data
    if (!actions || !activeConversationId || pending) {
      return []
    }
    return actions.flatMap((action) => {
      const view = readAgentBudgetAction(action)
      if (!view) {
        return []
      }
      if (view.conversationId !== activeConversationId) {
        return []
      }
      return [view]
    })
  }, [historyActions.data, activeConversationId, pending])

  const messagesWithHistoryActions = useMemo(() => {
    if (historyBudgetActions.length === 0) {
      return messages
    }
    const known = new Set(
      messages.flatMap((message) =>
        message.actions?.map((action) => action.actionId)
      )
    )
    const missing = historyBudgetActions.filter(
      (action) => !known.has(action.actionId)
    )
    if (missing.length === 0) {
      return messages
    }
    const lastAssistantIndex = messages.findLastIndex(
      (message) => message.role === "assistant"
    )
    if (lastAssistantIndex === -1) {
      return messages
    }
    return messages.map((message, index) =>
      index === lastAssistantIndex
        ? { ...message, actions: [...(message.actions ?? []), ...missing] }
        : message
    )
  }, [historyBudgetActions, messages])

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
    selectedSuggestion:
      suggestions.find((item) => item.id === selectedSuggestionId) ?? null,
    dismissSuggestion,
    handleSend,
    handleRetry,
    handleNewChat,
    handleSelectConversation,
    handleSelectSuggestion,
  }
}
