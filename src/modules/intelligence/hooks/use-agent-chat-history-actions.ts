"use client"

import { useMemo } from "react"

import { useAgentActions } from "@/src/modules/intelligence/hooks/use-agent-actions"
import { readAgentBudgetAction } from "@/src/modules/intelligence/lib/agent-actions"
import type { AgentChatUiMessage } from "@/src/modules/intelligence/types/agent-chat.types"

type UseAgentChatHistoryActionsOptions = {
  conversationId: string | null
  pending: boolean
  messages: readonly AgentChatUiMessage[]
  /** Mensaje que recibió la respuesta al abrir el historial. */
  anchorMessageId: string | null
}

/**
 * El historial no repite `actions[]` por mensaje: las propuestas se cargan del
 * listado de acciones y se cuelgan del mensaje que ya existía al abrir la
 * conversación. Así una propuesta vieja no se muda al último mensaje cuando
 * llega un turno nuevo.
 */
export function useAgentChatHistoryActions({
  conversationId,
  pending,
  messages,
  anchorMessageId,
}: UseAgentChatHistoryActionsOptions): readonly AgentChatUiMessage[] {
  const actionsQuery = useAgentActions(
    Boolean(conversationId) && !pending && messages.length > 0
  )

  return useMemo(() => {
    const actions = actionsQuery.data
    if (!actions || !conversationId || pending || !anchorMessageId) {
      return messages
    }
    const anchor = messages.find(
      (message) =>
        message.id === anchorMessageId && message.role === "assistant"
    )
    if (!anchor) {
      return messages
    }
    const knownActionIds = new Set(
      anchor.actions?.map((action) => action.actionId)
    )
    const missingActions = actions.flatMap((action) => {
      const view = readAgentBudgetAction(action)
      if (
        !view ||
        view.conversationId !== conversationId ||
        knownActionIds.has(view.actionId)
      ) {
        return []
      }
      return [view]
    })
    if (missingActions.length === 0) {
      return messages
    }
    return messages.map((message) =>
      message.id === anchorMessageId
        ? {
            ...message,
            actions: [...(message.actions ?? []), ...missingActions],
          }
        : message
    )
  }, [actionsQuery.data, anchorMessageId, conversationId, messages, pending])
}
