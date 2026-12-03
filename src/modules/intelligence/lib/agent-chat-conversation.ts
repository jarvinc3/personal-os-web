import type { AgentConversationDetail } from "@/src/modules/intelligence/types/agent-chat.types"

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
