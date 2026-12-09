import { ApiError } from "@/src/config/api-client.utils"

/** Texto de la línea: lo aplicado o lo deshecho, con el título del back. */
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
