"use client"

import { useHoldProgress } from "@/src/shared/hooks/use-hold-progress"

import { useAgentChatLauncher } from "./agent-chat-launcher"

/**
 * Pulsación larga sobre el botón del FAB o del tab bar para abrir el agente.
 * Sin host del agente el gesto queda desactivado.
 */
export function useAgentChatLongPress(onBeforeLaunch: () => void) {
  const agentChat = useAgentChatLauncher()
  const longPress = useHoldProgress({
    disabled: !agentChat.available,
    onLongPress: () => {
      if (!agentChat.available) {
        return
      }
      onBeforeLaunch()
      agentChat.launch()
    },
  })

  return { agentChat, longPress }
}
