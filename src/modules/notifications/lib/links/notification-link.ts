import { agentProposalHref } from "@/src/modules/intelligence"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import type { NotificationRecord } from "@/src/modules/notifications/types/notification.types"

/** Tipo con el que el back avisa una propuesta proactiva del agente. */
export const AGENT_PROPOSAL_NOTIFICATION_TYPE = "AI_PROACTIVE_SUGGESTION"

function readDataString(
  data: Record<string, unknown>,
  key: string
): string | null {
  const value = data[key]
  if (typeof value !== "string") {
    return null
  }
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

function readActionId(notification: NotificationRecord): string | null {
  if (notification.type !== AGENT_PROPOSAL_NOTIFICATION_TYPE) {
    return null
  }
  return readDataString(notification.data, "actionId")
}

/**
 * Destino de una notificación: la propuesta del agente abre el chat con su
 * tarjeta y un movimiento del banco lleva a su transacción. Sin destino, la
 * fila solo se marca leída.
 */
export function notificationHref({
  notification,
  pathname,
}: {
  notification: NotificationRecord
  pathname: string
}): string | undefined {
  const actionId = readActionId(notification)
  if (actionId) {
    return agentProposalHref({ pathname, actionId })
  }
  const transactionId = readDataString(notification.data, "transactionId")
  return transactionId
    ? APP_ROUTES.app.financeTransaction(transactionId)
    : undefined
}
