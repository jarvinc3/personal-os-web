import { ApiError } from "@/src/config/api-client.utils"
import { agentModuleLabel } from "@/src/modules/intelligence/lib/shared/agent-module-label"
import type {
  AgentMemory,
  AgentMemoryGroup,
} from "@/src/modules/intelligence/types/memories.types"

const MEMORY_NOT_FOUND_MESSAGE = "Ese dato ya no está guardado."
/** Aviso cuando el fallo llega sin mensaje propio. */
export const MEMORY_GENERIC_ERROR_MESSAGE =
  "No se pudo completar la operación. Inténtalo otra vez."

/**
 * Memorias agrupadas por módulo: primero las generales y luego los módulos por
 * nombre visible. Dentro de cada bloque se conserva el orden del back.
 */
export function groupAgentMemories(
  memories: readonly AgentMemory[]
): AgentMemoryGroup[] {
  const byModule = new Map<string, AgentMemory[]>()

  for (const memory of memories) {
    const slug = memory.moduleSlug?.trim() ?? ""
    const stored = byModule.get(slug)

    if (stored) {
      stored.push(memory)
      continue
    }

    byModule.set(slug, [memory])
  }

  return [...byModule.entries()]
    .map(([slug, grouped]) => ({
      slug: slug || null,
      label: agentModuleLabel(slug),
      memories: grouped,
    }))
    .sort(compareMemoryGroups)
}

function compareMemoryGroups(
  left: AgentMemoryGroup,
  right: AgentMemoryGroup
): number {
  if (left.slug === null || right.slug === null) {
    return left.slug === right.slug ? 0 : left.slug === null ? -1 : 1
  }

  return left.label.localeCompare(right.label, "es")
}

/**
 * Un 404 al editar o borrar significa que el dato ya no existe; el 409 del
 * tope llega con su mensaje en español desde el back.
 */
export function agentMemoryErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 404) {
      return MEMORY_NOT_FOUND_MESSAGE
    }

    return error.message
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return MEMORY_GENERIC_ERROR_MESSAGE
}
