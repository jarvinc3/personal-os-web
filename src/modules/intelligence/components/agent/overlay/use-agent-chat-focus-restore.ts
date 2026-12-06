"use client"

import { useEffect, useRef, type RefObject } from "react"

type AgentChatFocusRestoreOptions = {
  isOpen: boolean
  lastActiveElementRef: RefObject<HTMLElement | null>
  lastActiveWasTriggerRef: RefObject<boolean>
}

/** Al cerrar, devuelve el foco al control que abrió el chat. */
export function useAgentChatFocusRestore({
  isOpen,
  lastActiveElementRef,
  lastActiveWasTriggerRef,
}: AgentChatFocusRestoreOptions): void {
  const wasOpen = useRef(isOpen)

  useEffect(() => {
    if (wasOpen.current && !isOpen) {
      window.setTimeout(() => {
        const element = lastActiveElementRef.current
        const wasTrigger = lastActiveWasTriggerRef.current
        lastActiveElementRef.current = null
        lastActiveWasTriggerRef.current = false
        if (element?.isConnected) {
          element.focus()
          return
        }
        if (wasTrigger) {
          document
            .querySelector<HTMLElement>("[data-agent-chat-opener]")
            ?.focus()
        }
      }, 150)
    }
    wasOpen.current = isOpen
  }, [isOpen, lastActiveElementRef, lastActiveWasTriggerRef])
}
