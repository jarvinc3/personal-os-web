"use client"

import { useInfiniteQuery } from "@tanstack/react-query"

import { apiGet } from "@/src/config/api-client"
import { AGENT_ACTIVITY_QUERY_KEY } from "@/src/modules/intelligence/constants/query-keys"
import {
  agentActivityQueryPath,
  type AgentActivityStateFilter,
} from "@/src/modules/intelligence/lib/activity/agent-activity-filters"
import type { AgentActivityPage } from "@/src/modules/intelligence/types/agent-activity.types"
import { useAppStore } from "@/src/shared/store/app-store"

/**
 * Historial de acciones por cursor. El cursor no guarda los filtros: la página
 * siguiente repite módulo y estado.
 */
export function useAgentActivity({
  module,
  state,
}: {
  module: string
  state: AgentActivityStateFilter
}) {
  const session = useAppStore((store) => store.session)

  return useInfiniteQuery({
    queryKey: [...AGENT_ACTIVITY_QUERY_KEY, module, state],
    queryFn: ({ pageParam, signal }) =>
      apiGet<AgentActivityPage>(
        agentActivityQueryPath({ cursor: pageParam, module, state }),
        signal
      ),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore && lastPage.nextCursor ? lastPage.nextCursor : undefined,
    enabled: Boolean(session),
  })
}
