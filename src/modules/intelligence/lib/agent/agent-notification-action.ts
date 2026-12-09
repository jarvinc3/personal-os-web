import { ApiError } from "@/src/config/api-client.utils"
import { SHEET_QUERY_KEY } from "@/src/shared/lib/interaction/sheet-navigation"
import {
  AGENT_CHAT_ACTION_PARAM,
  AGENT_CHAT_SHEET_KEY,
} from "@/src/modules/intelligence/constants/agent-chat"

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

/** El back responde 404 cuando la propuesta no existe o no es del usuario. */
export function isMissingAgentAction(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404
}
