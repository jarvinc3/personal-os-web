"use client"

import { useQuery } from "@tanstack/react-query"

import { apiGet } from "@/src/config/api-client"
import { AGENT_CHAT_QUERY_KEY } from "@/src/modules/intelligence/hooks/agent/use-agent-chat"
import { findAgentActionById } from "@/src/modules/intelligence/lib/agent/agent-notification-action"
import type { AgentActionLike } from "@/src/modules/intelligence/types/agent-chat.types"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { useAppStore } from "@/src/shared/store/app-store"

/**
 * Propuesta que abrió la notificación. El listado del agente trae las del dueño
 * con su estado vigente, incluidas las ya resueltas, así que una propuesta
 * resuelta conserva su tarjeta y una inexistente queda en `null`.
 */
export function useAgentAction(actionId: string | null) {
  const session = useAppStore((state) => state.session)

  return useQuery({
    queryKey: [...AGENT_CHAT_QUERY_KEY, "actions"],
    queryFn: ({ signal }) =>
      apiGet<AgentActionLike[]>(API_ENDPOINTS.INTELLIGENCE.ACTIONS, signal),
    enabled: Boolean(session && actionId),
    select: (actions) => findAgentActionById(actions, actionId),
  })
}
