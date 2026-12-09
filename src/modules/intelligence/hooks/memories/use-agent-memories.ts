"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  ApiError,
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
} from "@/src/config/api-client"
import { AGENT_MEMORIES_QUERY_KEY } from "@/src/modules/intelligence/constants/query-keys"
import { AGENT_CHAT_QUERY_KEY } from "@/src/modules/intelligence/hooks/agent/use-agent-chat"
import type {
  AgentMemory,
  UpdateAgentMemoryPayload,
} from "@/src/modules/intelligence/types/memories.types"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { useAppStore } from "@/src/shared/store/app-store"

/** Un fallo de sesión o de dato no mejora reintentando. */
const UNRETRYABLE_STATUSES: ReadonlySet<number> = new Set([401, 403, 404])
const MAX_QUERY_RETRIES = 2
/** En Ajustes solo se ven las confirmadas; las propuestas viven en el chat. */
const CONFIRMED_MEMORIES_QUERY = "status=CONFIRMED"

function shouldRetryMemoriesQuery(
  failureCount: number,
  error: unknown
): boolean {
  if (error instanceof ApiError && UNRETRYABLE_STATUSES.has(error.status)) {
    return false
  }

  return failureCount < MAX_QUERY_RETRIES
}

/** Lo que el agente recuerda del dueño, para la sección de Ajustes. */
export function useAgentMemories() {
  const session = useAppStore((state) => state.session)

  return useQuery({
    queryKey: AGENT_MEMORIES_QUERY_KEY,
    queryFn: ({ signal }) =>
      apiGet<AgentMemory[]>(
        `${API_ENDPOINTS.INTELLIGENCE.MEMORIES}?${CONFIRMED_MEMORIES_QUERY}`,
        signal
      ),
    enabled: Boolean(session),
    retry: shouldRetryMemoriesQuery,
  })
}

function useInvalidateAgentMemories() {
  const queryClient = useQueryClient()

  return () =>
    queryClient.invalidateQueries({ queryKey: AGENT_MEMORIES_QUERY_KEY })
}

/**
 * El historial del chat devuelve las propuestas pendientes: confirmar o
 * descartar cambia también lo que el chat tiene que pintar.
 */
function useInvalidateAfterMemoryProposal() {
  const queryClient = useQueryClient()

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: AGENT_MEMORIES_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: AGENT_CHAT_QUERY_KEY }),
    ])
}

export function useUpdateAgentMemory() {
  const invalidate = useInvalidateAgentMemories()

  return useMutation({
    mutationFn: ({
      memoryId,
      content,
    }: {
      memoryId: string
      content: UpdateAgentMemoryPayload["content"]
    }) =>
      apiPatch<AgentMemory>(API_ENDPOINTS.INTELLIGENCE.MEMORY(memoryId), {
        content,
      }),
    onSuccess: invalidate,
  })
}

export function useDeleteAgentMemory() {
  const invalidate = useInvalidateAgentMemories()

  return useMutation({
    mutationFn: (memoryId: string) =>
      apiDelete<void>(API_ENDPOINTS.INTELLIGENCE.MEMORY(memoryId)),
    onSuccess: invalidate,
  })
}

export function useConfirmAgentMemory() {
  const invalidate = useInvalidateAfterMemoryProposal()

  return useMutation({
    mutationFn: (memoryId: string) =>
      apiPost<AgentMemory>(API_ENDPOINTS.INTELLIGENCE.MEMORY_CONFIRM(memoryId)),
    onSuccess: invalidate,
  })
}

export function useDiscardAgentMemory() {
  const invalidate = useInvalidateAfterMemoryProposal()

  return useMutation({
    mutationFn: (memoryId: string) =>
      apiPost<void>(API_ENDPOINTS.INTELLIGENCE.MEMORY_DISCARD(memoryId)),
    onSuccess: invalidate,
  })
}
