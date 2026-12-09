"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { apiPost } from "@/src/config/api-client"
import { FINANCE_QUERY_KEY } from "@/src/modules/finance"
import { agentActionQueryKey } from "@/src/modules/intelligence/hooks/agent/use-agent-action"
import { AGENT_CHAT_QUERY_KEY } from "@/src/modules/intelligence/hooks/agent/use-agent-chat"
import type { AgentActionResult } from "@/src/modules/intelligence/types/agent-chat.types"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"

/** Confirmar o descartar cambia el presupuesto y el estado de la propuesta. */
function useInvalidateAfterAction() {
  const queryClient = useQueryClient()

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: AGENT_CHAT_QUERY_KEY }),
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

/**
 * Deshacer devuelve la acción ya actualizada. Se guarda en su caché para que la
 * línea del chat pase a «Deshice» sin otra consulta, y se invalida el chat y
 * Finanzas como al aplicar.
 */
export function useUndoAgentAction() {
  const queryClient = useQueryClient()
  const invalidate = useInvalidateAfterAction()

  return useMutation({
    mutationFn: (actionId: string) =>
      apiPost<AgentActionResult>(
        API_ENDPOINTS.INTELLIGENCE.ACTION_UNDO(actionId)
      ),
    onSuccess: async (result, actionId) => {
      queryClient.setQueryData(agentActionQueryKey(actionId), result.action)
      await invalidate()
    },
  })
}
