"use client"

import { useQuery } from "@tanstack/react-query"

import { apiGet } from "@/src/config/api-client"
import { AGENT_CHAT_QUERY_KEY } from "@/src/modules/intelligence/hooks/agent/use-agent-chat"
import { isMissingAgentAction } from "@/src/modules/intelligence/lib/agent/agent-notification-action"
import type { AgentActionDetail } from "@/src/modules/intelligence/types/agent-chat.types"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { useAppStore } from "@/src/shared/store/app-store"

/**
 * Propuesta que abrió la notificación. El back responde 404 cuando no existe o
 * no es del usuario, así que ese caso no se reintenta; el resto, una vez.
 */
export function agentActionQueryKey(actionId: string) {
  return [...AGENT_CHAT_QUERY_KEY, "action", actionId] as const
}

export function useAgentAction(actionId: string) {
  const session = useAppStore((state) => state.session)

  return useQuery({
    queryKey: agentActionQueryKey(actionId),
    queryFn: ({ signal }) =>
      apiGet<AgentActionDetail>(
        API_ENDPOINTS.INTELLIGENCE.ACTION(actionId),
        signal
      ),
    enabled: Boolean(session),
    retry: (failureCount, error) =>
      !isMissingAgentAction(error) && failureCount < 1,
  })
}
