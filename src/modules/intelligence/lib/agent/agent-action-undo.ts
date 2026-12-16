import { ApiError } from "@/src/config/api-client.utils"

/**
 * Aviso para las acciones irreversibles del lote 2 del back (#638) que todavía
 * no publican vista previa ni `warnings`. Cuando el back los envíe, la tarjeta
 * usará la vista previa del back y este respaldo no se verá.
 */
const IRREVERSIBLE_PROPOSAL_WARNING =
  "Esta acción no se puede deshacer, así que no habrá botón para revertirla."

const IRREVERSIBLE_PROPOSAL_ACTIONS: ReadonlySet<string> = new Set([
  "finance_loan_pay_installment",
  "finance_loan_prepay",
  "finance_receivable_payment_record",
])

/** Devuelve el aviso local solo para las acciones irreversibles conocidas. */
export function irreversibleProposalWarning(actionType: string): string | null {
  return IRREVERSIBLE_PROPOSAL_ACTIONS.has(actionType)
    ? IRREVERSIBLE_PROPOSAL_WARNING
    : null
}

export function agentActionUndoLineText({
  title,
  undone,
}: {
  title: string
  undone: boolean
}): string {
  return `${undone ? "Deshice" : "Apliqué"}: ${title}`
}

/**
 * Un 409 trae el motivo en español del back («El plazo para deshacer venció.»);
 * el resto se explica sin tecnicismos.
 */
export function describeAgentUndoFailure(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 404) {
      return "La acción ya no existe."
    }
    return error.message
  }
  return "No se pudo deshacer. Inténtalo otra vez."
}
