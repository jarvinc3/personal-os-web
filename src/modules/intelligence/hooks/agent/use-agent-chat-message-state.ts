"use client"

import { useCallback, useState } from "react"

import type { AgentChatUiMessage } from "@/src/modules/intelligence/types/agent-chat.types"

/** Mensajes pintados en el hilo; el stream muta el mensaje del asistente. */
export function useAgentChatMessageState() {
  const [messages, setMessages] = useState<AgentChatUiMessage[]>([])

  const updateAssistant = useCallback(
    (assistantId: string, update: Partial<AgentChatUiMessage>) => {
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId ? { ...message, ...update } : message
        )
      )
    },
    []
  )

  return { messages, setMessages, updateAssistant }
}
