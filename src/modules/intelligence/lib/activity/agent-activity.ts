import {
  MODEL_NOT_RECORDED_LABEL,
  modelLabel,
} from "@/src/modules/intelligence/lib/shared/model-label"
import type {
  AgentActivityItem,
  AgentActivityOrigin,
  AgentActivityState,
} from "@/src/modules/intelligence/types/agent-activity.types"

export const AGENT_ACTIVITY_STATE_LABELS: Record<AgentActivityState, string> = {
  pending: "Pendiente",
  running: "En proceso",
  applied: "Aplicada",
  failed: "Falló",
  cancelled: "Cancelada",
  undone: "Deshecha",
}

export const AGENT_ACTIVITY_ORIGIN_LABELS: Record<AgentActivityOrigin, string> =
  {
    chat: "Chat",
    suggestion: "Sugerencia",
    email: "Correo",
    other: "Otro",
  }

/** Motivo cuando el back no manda uno legible; la fila nunca queda muda. */
export const AGENT_ACTIVITY_NO_UNDO_REASON = "Esta acción no se puede deshacer."

/** Estado que ve el dueño a partir de la fila guardada que publica el back. */
export function agentActivityState(
  item: Pick<AgentActivityItem, "status" | "outcome">
): AgentActivityState {
  if (item.outcome === "UNDONE") {
    return "undone"
  }

  if (item.status === "SUCCESS") {
    return "applied"
  }

  if (item.status === "FAILED") {
    return "failed"
  }

  if (item.status === "CANCELLED") {
    return "cancelled"
  }

  if (item.status === "RUNNING") {
    return "running"
  }

  return "pending"
}

export type AgentActivityUndoState = "hidden" | "available" | "blocked"

/**
 * Solo una acción aplicada ofrece Deshacer. El back decide si se puede; la
 * fila no lo deduce de las fechas ni del tipo de acción.
 */
export function agentActivityUndoState(
  item: Pick<AgentActivityItem, "status" | "outcome" | "undoable">
): AgentActivityUndoState {
  if (agentActivityState(item) !== "applied") {
    return "hidden"
  }

  return item.undoable ? "available" : "blocked"
}

/** El motivo en español del back; si falta, el aviso se escribe igual. */
export function agentActivityBlockedReason(
  item: Pick<AgentActivityItem, "undoBlockedReason">
): string {
  return item.undoBlockedReason?.trim() || AGENT_ACTIVITY_NO_UNDO_REASON
}

/** El modelo de la llamada que propuso la acción; sin registro, se dice. */
export function agentActivityModelText(
  item: Pick<AgentActivityItem, "provider" | "model">
): string {
  return item.model?.trim()
    ? `Modelo: ${modelLabel({ provider: item.provider, model: item.model })}`
    : MODEL_NOT_RECORDED_LABEL
}

export type AgentActivitySectionState = "loading" | "error" | "empty" | "ready"

/** Primera tanda: carga, fallo, lista vacía o filas. */
export function resolveAgentActivitySectionState({
  isPending,
  isError,
  itemCount,
}: {
  isPending: boolean
  isError: boolean
  itemCount: number
}): AgentActivitySectionState {
  if (isPending) {
    return "loading"
  }

  if (isError) {
    return "error"
  }

  return itemCount > 0 ? "ready" : "empty"
}
