"use client"

import { useQuery } from "@tanstack/react-query"

import { apiGet } from "@/src/config/api-client"
import type { AgentUsage } from "@/src/modules/intelligence/types/agent-chat.types"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { useAppStore } from "@/src/shared/store/app-store"

export const AGENT_USAGE_QUERY_KEY = ["intelligence", "agent-usage"] as const

/**
 * Uso diario del presupuesto de IA. Vive fuera de la caché del chat para que
 * cada turno lo actualice con el `done` en lugar de pedirlo otra vez.
 */
export function useAgentUsage(enabled: boolean) {
  const session = useAppStore((state) => state.session)

  return useQuery({
    queryKey: AGENT_USAGE_QUERY_KEY,
    queryFn: ({ signal }) =>
      apiGet<AgentUsage>(API_ENDPOINTS.INTELLIGENCE.AGENT_USAGE, signal),
    enabled: Boolean(session && enabled),
  })
}
