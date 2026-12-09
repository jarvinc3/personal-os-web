import type {
  AgentChatUiMessage,
  AgentConversationDetail,
} from "@/src/modules/intelligence/types/agent-chat.types"
import { budgetActionsFromAnswer } from "@/src/modules/intelligence/lib/agent/agent-actions"
import { readAgentChatQuestion } from "@/src/modules/intelligence/lib/agent/questions/agent-questions"
import { toolLinesFromHistory } from "@/src/modules/intelligence/lib/agent/agent-chat-tools"

/**
 * Mensajes del historial listos para el chat. Cada mensaje del asistente trae
 * sus `actions` con el estado vigente, así que la tarjeta vuelve a su sitio sin
 * otra consulta; lo mismo con el dato que el agente propuso recordar.
 */
export function toChatUiMessages(
  messages: AgentConversationDetail["messages"]
): AgentChatUiMessage[] {
  return messages.flatMap((message, index) => {
    if (message.role !== "user" && message.role !== "assistant") {
      return []
    }
    const actions = budgetActionsFromAnswer(message.actions)
    const tools = toolLinesFromHistory(message.toolCalls)
    return [
      {
        id: `${message.role}-${index}-${message.createdAt}`,
        role: message.role,
        content: message.content,
        status: "done" as const,
        ...(actions.length > 0 ? { actions } : {}),
        ...(message.memoryProposal
          ? { memoryProposal: message.memoryProposal }
          : {}),
        ...(message.question
          ? { question: readAgentChatQuestion(message.question) }
          : {}),
        ...(tools.length > 0 ? { tools } : {}),
      },
    ]
  })
}

/**
 * Conversación que pinta el chat. Con «Nuevo chat» activo se ignora el cache de
 * la última conversación: si no, el primer mensaje se guardaría en la anterior
 * y al volver aparecerían sus mensajes viejos (#641).
 */
export function resolveActiveConversation({
  conversationId,
  newChat,
  detail,
  latest,
}: {
  conversationId: string | null
  newChat: boolean
  detail: AgentConversationDetail | null | undefined
  latest: AgentConversationDetail | null | undefined
}): AgentConversationDetail | null {
  if (detail) {
    return detail
  }
  if (conversationId || newChat) {
    return null
  }
  return latest ?? null
}

/**
 * El mensaje recién transmitido se pierde si el refetch de la conversación
 * reemplaza el estado local antes de que el turno cierre (#640). Mientras haya
 * un turno local en curso o recién terminado, la vista conserva sus mensajes;
 * solo hidrata al abrir otra conversación.
 */
export function shouldHydrateConversation({
  activeConversationId,
  loadedConversationId,
  pending,
  hasLocalTurn,
}: {
  activeConversationId: string | null
  loadedConversationId: string | null
  pending: boolean
  hasLocalTurn: boolean
}): boolean {
  if (!activeConversationId || pending || hasLocalTurn) {
    return false
  }
  return loadedConversationId !== activeConversationId
}
