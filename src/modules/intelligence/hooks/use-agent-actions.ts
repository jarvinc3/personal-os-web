"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { apiGet, apiPost } from "@/src/config/api-client"
import { FINANCE_QUERY_KEY } from "@/src/modules/finance"
import type {
  AgentActionLike,
  AgentActionResult,
} from "@/src/modules/intelligence/types/agent-chat.types"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { useAppStore } from "@/src/shared/store/app-store"

export const AGENT_ACTIONS_QUERY_KEY = [
  "intelligence",
  "agent-actions",
] as const

/**
 * Acciones recientes del agente. La conversación no las repite por mensaje, así
 * que el historial se apoya en esta lista y en el `conversationId` del payload
 * cuando el back lo incluye.
 */
export function useAgentActions(enabled: boolean) {
  const session = useAppStore((state) => state.session)

  return useQuery({
    queryKey: AGENT_ACTIONS_QUERY_KEY,
    queryFn: ({ signal }) =>
      apiGet<AgentActionLike[]>(API_ENDPOINTS.INTELLIGENCE.ACTIONS, signal),
    enabled: Boolean(session && enabled),
    staleTime: 15_000,
  })
}

function useInvalidateAfterAction() {
  const queryClient = useQueryClient()

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: AGENT_ACTIONS_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: FINANCE_QUERY_KEY }),
    ])
  }
}

export function useConfirmAgentAction() {
  const invalidate = useInvalidateAfterAction()

  return useMutation({
    mutationFn: (actionId: string) =>
      apiPost<AgentActionResult>(
        API_ENDPOINTS.INTELLIGENCE.ACTION_CONFIRM(actionId)
      ),
    onSuccess: invalidate,
  })
}

export function useCancelAgentAction() {
  const invalidate = useInvalidateAfterAction()

  return useMutation({
    mutationFn: (actionId: string) =>
      apiPost<AgentActionResult>(
        API_ENDPOINTS.INTELLIGENCE.ACTION_CANCEL(actionId)
      ),
    onSuccess: invalidate,
  })
}
