"use client"

import { useAgentChatLauncher } from "@/src/shared/components/agent-chat/agent-chat-launcher"
import { useTabBarVisible } from "@/src/shared/context/tab-bar-context"
import { useIsMobile } from "@/src/shared/hooks/use-mobile"

const DOCK_FALLBACK_HEIGHT = 76

/** Alto del dock del tab bar cuando el composer vive dentro del shell móvil. */
export function useAgentChatOverlayLayout() {
  const isMobile = useIsMobile()
  const tabBarVisible = useTabBarVisible()
  const { composerSlot, dockHeight } = useAgentChatLauncher()
  const reserveDock = isMobile && tabBarVisible
  const composerInDock = reserveDock && composerSlot !== null
  const dockOffset = reserveDock ? dockHeight || DOCK_FALLBACK_HEIGHT : 0

  return { isMobile, composerSlot, composerInDock, dockOffset }
}
