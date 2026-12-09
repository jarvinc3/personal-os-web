import { MEMORY_GENERIC_ERROR_MESSAGE } from "@/src/modules/intelligence/lib/memories/agent-memories"

/** Decisión pendiente, envío en curso o resultado de la tarjeta del chat. */
export type AgentMemoryProposalState =
  "pending" | "saving" | "saved" | "discarded" | "failed"

type MemoryProposalBadge = {
  label: string
  variant: "secondary" | "success" | "destructive"
}

const MEMORY_PROPOSAL_BADGES: Record<
  AgentMemoryProposalState,
  MemoryProposalBadge | null
> = {
  pending: null,
  saving: { label: "Guardando", variant: "secondary" },
  saved: { label: "Guardado", variant: "success" },
  discarded: { label: "Descartado", variant: "secondary" },
  failed: { label: "Falló", variant: "destructive" },
}

const SAVED_NOTICE =
  "Ya está en Ajustes › IA. El agente podrá usarlo en las próximas respuestas."
const DISCARDED_NOTICE = "No se guardó: el agente no lo volverá a proponer."

export function agentMemoryProposalBadge(
  state: AgentMemoryProposalState
): MemoryProposalBadge | null {
  return MEMORY_PROPOSAL_BADGES[state]
}

/** Lo que se lee bajo el dato; nada mientras la decisión sigue abierta. */
export function agentMemoryProposalNotice({
  state,
  failure,
}: {
  state: AgentMemoryProposalState
  failure: string | null
}): string | null {
  if (state === "failed") {
    return failure ?? MEMORY_GENERIC_ERROR_MESSAGE
  }

  if (state === "saved") {
    return SAVED_NOTICE
  }

  if (state === "discarded") {
    return DISCARDED_NOTICE
  }

  return null
}

/** Los botones se ven hasta que hay una decisión, y se bloquean al enviar. */
export function agentMemoryProposalShowsDecision(
  state: AgentMemoryProposalState
): boolean {
  return state === "pending" || state === "saving" || state === "failed"
}
