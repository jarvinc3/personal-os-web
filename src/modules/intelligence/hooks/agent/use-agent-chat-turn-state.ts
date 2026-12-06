"use client"

import { useRef, useState } from "react"

/** Marcas del turno en curso: conversación recién creada y primer turno local. */
export function useAgentChatTurnState() {
  const [pendingConversationId, setPendingConversationId] = useState<
    string | null
  >(null)
  const loadedIdRef = useRef<string | null>(null)
  const hasLocalTurnRef = useRef(false)

  return {
    pendingConversationId,
    setPendingConversationId,
    loadedIdRef,
    hasLocalTurnRef,
  }
}
