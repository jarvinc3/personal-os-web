"use client"

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { apiGet, apiPost, apiPostEventStream } from "@/src/config/api-client"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { useAppStore } from "@/src/shared/store/app-store"
import {
  agentInvocationContextKey,
  agentInvocationContextView,
} from "@/src/modules/intelligence/lib/agent/agent-chat-context"
import { buildAgentConversationsPath } from "@/src/modules/intelligence/lib/agent/agent-conversations-request"
import { readAgentStream } from "@/src/modules/intelligence/lib/agent/agent-chat-stream"
import { AGENT_USAGE_QUERY_KEY } from "@/src/modules/intelligence/hooks/agent/use-agent-usage"
import type {
  AgentConversationCreated,
  AgentConversationDetail,
  AgentConversationPage,
  AgentInvocationContext,
  AgentSendMessageBody,
  AgentStreamEvent,
} from "@/src/modules/intelligence/types/agent-chat.types"

export const AGENT_CHAT_QUERY_KEY = ["intelligence", "agent-chat"] as const

export function useAgentConversation(conversationId: string | null) {
  const session = useAppStore((state) => state.session)

  return useQuery({
    queryKey: [...AGENT_CHAT_QUERY_KEY, "conversation", conversationId],
    queryFn: ({ signal }) =>
      apiGet<AgentConversationDetail>(
        API_ENDPOINTS.INTELLIGENCE.CONVERSATION(conversationId!),
        signal
      ),
    enabled: Boolean(session && conversationId),
  })
}

export function useLatestAgentConversation(
  context: AgentInvocationContext | null,
  enabled: boolean
) {
  const session = useAppStore((state) => state.session)
  // La vista, sin filtros, es la clave de caché: cambiar un filtro de la misma
  // vista retoma la misma conversación en vez de pedirla de nuevo.
  const contextView = context ? agentInvocationContextView(context) : null

  return useQuery({
    queryKey: [...AGENT_CHAT_QUERY_KEY, "latest", contextView],
    queryFn: async ({ signal }) => {
      const contextKey = await agentInvocationContextKey(context!)
      return apiGet<{ conversation: AgentConversationDetail | null }>(
        `${API_ENDPOINTS.INTELLIGENCE.CONVERSATION_LATEST}?context=${contextKey}`,
        signal
      )
    },
    enabled: Boolean(session && context && enabled),
  })
}

export function useAgentConversations(enabled: boolean) {
  const session = useAppStore((state) => state.session)

  return useInfiniteQuery({
    queryKey: [...AGENT_CHAT_QUERY_KEY, "list"],
    queryFn: ({ pageParam, signal }) =>
      apiGet<AgentConversationPage>(
        buildAgentConversationsPath({ cursor: pageParam }),
        signal
      ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    enabled: Boolean(session && enabled),
  })
}

export function useCreateAgentConversation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (context: AgentInvocationContext | null) =>
      apiPost<AgentConversationCreated>(
        API_ENDPOINTS.INTELLIGENCE.CONVERSATIONS,
        context ? { context } : {}
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [...AGENT_CHAT_QUERY_KEY, "list"],
      })
    },
  })
}

export function useSendAgentMessage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      conversationId,
      content,
      clientMessageId,
      context,
      answerToQuestionId,
      signal,
      onEvent,
    }: {
      conversationId: string
      content: string
      clientMessageId: string
      context: AgentInvocationContext | null
      answerToQuestionId?: string
      signal?: AbortSignal
      onEvent: (event: AgentStreamEvent) => void
    }) => {
      const body: AgentSendMessageBody = {
        content,
        clientMessageId,
        stream: true,
        ...(context ? { context } : {}),
        ...(answerToQuestionId ? { answerToQuestionId } : {}),
      }
      const stream = await apiPostEventStream(
        API_ENDPOINTS.INTELLIGENCE.CONVERSATION_MESSAGES(conversationId),
        body,
        signal
      )
      return readAgentStream({ body: stream, signal, onEvent })
    },
    onSuccess: async (answer) => {
      // El `done` ya trae el uso del turno: se escribe en la caché y no se pide.
      queryClient.setQueryData(AGENT_USAGE_QUERY_KEY, answer.usage)
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...AGENT_CHAT_QUERY_KEY, "conversation"],
        }),
        queryClient.invalidateQueries({
          queryKey: [...AGENT_CHAT_QUERY_KEY, "latest"],
        }),
        queryClient.invalidateQueries({
          queryKey: [...AGENT_CHAT_QUERY_KEY, "list"],
        }),
      ])
    },
  })
}
