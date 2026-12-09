import { SHEET_QUERY_KEY } from "@/src/shared/lib/interaction/sheet-navigation"
import {
  AGENT_CHAT_ACTION_PARAM,
  AGENT_CHAT_SHEET_KEY,
} from "@/src/modules/intelligence/constants/agent-chat"
import type { AgentActionLike } from "@/src/modules/intelligence/types/agent-chat.types"

/**
 * URL que abre el overlay del agente con una propuesta concreta. La usa la
 * notificación de una propuesta proactiva para llevar al chat.
 */
export function agentProposalHref({
  pathname,
  actionId,
}: {
  pathname: string
  actionId: string
}): string {
  const params = new URLSearchParams()
  params.set(SHEET_QUERY_KEY, AGENT_CHAT_SHEET_KEY)
  params.set(AGENT_CHAT_ACTION_PARAM, actionId)
  return `${pathname}?${params.toString()}`
}

/** La propuesta pedida dentro de la lista de acciones del dueño. */
export function findAgentActionById(
  actions: readonly AgentActionLike[] | null | undefined,
  actionId: string | null
): AgentActionLike | null {
  if (!actionId || !actions) {
    return null
  }
  return actions.find((action) => action.id === actionId) ?? null
}
