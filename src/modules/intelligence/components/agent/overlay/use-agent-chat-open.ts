"use client"

import { useCallback, type RefObject } from "react"

import {
  AGENT_CHAT_CONTEXT_PARAM,
  AGENT_CHAT_SUGGESTION_PARAM,
} from "@/src/modules/intelligence/constants/agent-chat"
import { encodeAgentContext } from "@/src/modules/intelligence/lib/agent/agent-chat-context"
import type { AgentInvocationContext } from "@/src/modules/intelligence/types/agent-chat.types"
import type { AgentChatLaunchOptions } from "@/src/shared/components/agent-chat/agent-chat-launcher"
import type { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import type { SheetExtraParams } from "@/src/shared/lib/interaction/sheet-navigation"

type AgentChatOverlayState = ReturnType<typeof useSheetParam>

type AgentChatOpenOptions = {
  overlayRef: RefObject<AgentChatOverlayState>
  currentContextRef: RefObject<AgentInvocationContext>
  lastActiveElementRef: RefObject<HTMLElement | null>
  lastActiveWasTriggerRef: RefObject<boolean>
}

/** Abre el overlay con el contexto de la ruta y recuerda dónde devolver el foco. */
export function useAgentChatOpen({
  overlayRef,
  currentContextRef,
  lastActiveElementRef,
  lastActiveWasTriggerRef,
}: AgentChatOpenOptions): (options?: AgentChatLaunchOptions) => void {
  return useCallback(
    (options?: AgentChatLaunchOptions) => {
      const currentOverlay = overlayRef.current
      if (currentOverlay.open) {
        if (options?.suggestionId) {
          currentOverlay.setOpen(true, currentOverlay.sheetId, {
            [AGENT_CHAT_SUGGESTION_PARAM]: options.suggestionId,
          })
        }
        return
      }
      const activeElement =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null
      lastActiveElementRef.current = activeElement
      lastActiveWasTriggerRef.current =
        activeElement?.hasAttribute("data-agent-chat-opener") ?? false
      const extraParams: SheetExtraParams = {
        [AGENT_CHAT_CONTEXT_PARAM]: encodeAgentContext(
          currentContextRef.current
        ),
        [AGENT_CHAT_SUGGESTION_PARAM]: options?.suggestionId ?? null,
      }
      currentOverlay.setOpen(true, undefined, extraParams)
    },
    [
      currentContextRef,
      lastActiveElementRef,
      lastActiveWasTriggerRef,
      overlayRef,
    ]
  )
}
