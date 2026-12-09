import { z } from "zod"

import type { UpdateAgentMemoryPayload } from "@/src/modules/intelligence/types/memories.types"

/** Tope de un dato que el agente recuerda; el mismo que aplica el back. */
export const MAX_MEMORY_CHARS = 280

const EMPTY_MEMORY_MESSAGE = "Escribe el dato que quieres recordar."
const LONG_MEMORY_MESSAGE = `El dato no puede pasar de ${MAX_MEMORY_CHARS} caracteres.`

export const agentMemorySchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, EMPTY_MEMORY_MESSAGE)
    .max(MAX_MEMORY_CHARS, LONG_MEMORY_MESSAGE),
})

export type AgentMemoryFormValues = z.infer<typeof agentMemorySchema>

/** El back guarda una sola línea, sin espacios de sobra. */
export function buildAgentMemoryPayload(
  values: AgentMemoryFormValues
): UpdateAgentMemoryPayload {
  return { content: values.content.replace(/\s+/g, " ") }
}

/** Contador del campo, al lado del tope: «32/280». */
export function agentMemoryLengthLabel(length: number): string {
  return `${length}/${MAX_MEMORY_CHARS}`
}
