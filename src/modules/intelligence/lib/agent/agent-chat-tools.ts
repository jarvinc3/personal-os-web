import type {
  AgentChatToolLine,
  AgentConversationToolCall,
} from "@/src/modules/intelligence/types/agent-chat.types"

/** Una llamada que falla conserva su etiqueta en español; nunca un error crudo. */
function lineFromCall(call: AgentConversationToolCall): AgentChatToolLine {
  return {
    callId: call.callId,
    label: call.label,
    status: call.ok ? "done" : "error",
    ...(call.actionId ? { actionId: call.actionId } : {}),
  }
}

/** Las herramientas de un turno ya cerrado, tal como las devuelve el historial. */
export function toolLinesFromHistory(
  calls: readonly AgentConversationToolCall[] | undefined
): readonly AgentChatToolLine[] {
  return (calls ?? []).map(lineFromCall)
}

/**
 * Cada `tool_start` abre una línea y cada `tool_end` la cierra. Un `tool_end`
 * sin su inicio también entra, así el reintento de un turno no pierde la línea.
 */
export function upsertAgentToolLine(
  lines: readonly AgentChatToolLine[] | undefined,
  next: AgentChatToolLine
): readonly AgentChatToolLine[] {
  const current = lines ?? []
  const index = current.findIndex((line) => line.callId === next.callId)
  if (index === -1) {
    return [...current, next]
  }
  return current.map((line, position) => (position === index ? next : line))
}

/** El grupo plegado nombra cuántas cosas consultó y si alguna falló. */
export function agentToolGroupLabel(
  lines: readonly AgentChatToolLine[]
): string {
  const failed = lines.filter((line) => line.status === "error").length
  const base = `Consulté ${lines.length} cosas`
  if (failed === 0) {
    return base
  }
  return `${base}, ${failed} ${failed === 1 ? "falló" : "fallaron"}`
}
