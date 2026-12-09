import type { components } from "@/src/config/api-contract/api-schema"

type AiSchemas = components["schemas"]

/** Estados que acepta el filtro del historial. */
export type AgentActivityFilterState =
  "pending" | "applied" | "failed" | "cancelled" | "undone"

/** Estado visible de una fila; `running` es transitorio y no se filtra. */
export type AgentActivityState = AgentActivityFilterState | "running"

/** De dónde salió la acción: chat, chip de sugerencia, correo u otro. */
export type AgentActivityOrigin = AiSchemas["AiActionListItemDto"]["origin"]

/**
 * Fila del historial de acciones. El contrato declara `undoBlockedReason` como
 * objeto porque el DTO del back no fija su tipo; el API manda el motivo en
 * español como texto.
 */
export type AgentActivityItem = Omit<
  AiSchemas["AiActionListItemDto"],
  "undoBlockedReason"
> & { undoBlockedReason: string | null }

export type AgentActivityPage = Omit<AiSchemas["AiActionPageDto"], "items"> & {
  items: AgentActivityItem[]
}
