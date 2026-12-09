import type { components } from "@/src/config/api-contract/api-schema"

type AiSchemas = components["schemas"]

/**
 * Un dato que el agente recuerda del dueño; el back decide si está confirmado.
 * El contrato declara `moduleSlug` y `lastUsedAt` como objeto porque el DTO del
 * back no fija su tipo; el API manda un slug y una fecha ISO.
 */
export type AgentMemory = Omit<
  AiSchemas["AiMemoryDto"],
  "moduleSlug" | "lastUsedAt"
> & {
  moduleSlug: string | null
  lastUsedAt: string | null
}

/** Dato propuesto en un turno o en el historial, a la espera de confirmación. */
export type AgentMemoryProposal = AiSchemas["AiMemoryProposalDto"]

/** Edición del dato: el texto nuevo y, con él, la confirmación. */
export type UpdateAgentMemoryPayload = AiSchemas["UpdateAiMemoryDto"]

/** Bloque de la lista de Ajustes: un módulo o los datos generales. */
export type AgentMemoryGroup = {
  slug: string | null
  label: string
  memories: readonly AgentMemory[]
}
