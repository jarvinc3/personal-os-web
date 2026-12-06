"use client"

import { useCallback, type Dispatch, type SetStateAction } from "react"

import type { AgentChatTurnInput } from "@/src/modules/intelligence/hooks/agent/agent-chat-turn-send"
import type {
  AgentChatUiMessage,
  AgentInvocationContext,
} from "@/src/modules/intelligence/types/agent-chat.types"

type AgentChatSendOptions = {
  draft: string
  pending: boolean
  context: AgentInvocationContext | null
  streamTurn: (turn: AgentChatTurnInput) => Promise<void>
  clearSelection: () => void
  setDraft: Dispatch<SetStateAction<string>>
  setMessages: Dispatch<SetStateAction<AgentChatUiMessage[]>>
}

/** Envía el borrador: pinta el mensaje del usuario y el del asistente vacío. */
export function useAgentChatSend({
  draft,
  pending,
  context,
  streamTurn,
  clearSelection,
  setDraft,
  setMessages,
}: AgentChatSendOptions): () => void {
  return useCallback(() => {
    const text = draft.trim()
    if (!text || pending) {
      return
    }
    const clientMessageId = crypto.randomUUID()
    const assistantId = `assistant-${clientMessageId}`
    setDraft("")
    clearSelection()
    setMessages((current) => [
      ...current,
      {
        id: `user-${clientMessageId}`,
        role: "user",
        content: text,
        status: "done",
      },
      {
        id: assistantId,
        role: "assistant",
        content: "",
        status: "streaming",
        clientMessageId,
      },
    ])
    void streamTurn({ text, clientMessageId, assistantId, context })
  }, [
    clearSelection,
    context,
    draft,
    pending,
    setDraft,
    setMessages,
    streamTurn,
  ])
}
