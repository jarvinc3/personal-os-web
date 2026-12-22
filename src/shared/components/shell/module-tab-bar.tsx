"use client"

import { useAgentChatLongPress } from "@/src/shared/components/agent-chat/use-agent-chat-long-press"
import { useModuleFabRegistration } from "@/src/shared/components/fab/module-fab-context"
import { TabBarBackdrop } from "@/src/shared/components/shell/tab-bar/tab-bar-backdrop"
import { TabBarCapsules } from "@/src/shared/components/shell/tab-bar/tab-bar-capsules"
import { TabBarComposerSlot } from "@/src/shared/components/shell/tab-bar/tab-bar-composer-slot"
import { TabBarRightControl } from "@/src/shared/components/shell/tab-bar/tab-bar-right-control"
import { useDismissOnEscape } from "@/src/shared/components/shell/tab-bar/use-dismiss-on-escape"
import { useFadingTabHref } from "@/src/shared/components/shell/tab-bar/use-fading-tab-href"
import { useTabBarDock } from "@/src/shared/components/shell/tab-bar/use-tab-bar-dock"
import { useTabBarMenu } from "@/src/shared/components/shell/tab-bar/use-tab-bar-menu"
import { useTabBarSelection } from "@/src/shared/context/tab-bar-context"
import { isModuleSectionActive } from "@/src/shared/lib/nav/module-nav-active"
import { cn } from "@/src/shared/lib/utils"
import type { ModuleNavItem } from "@/src/shared/types/module-nav.types"
import { useReducedMotion } from "framer-motion"
import { usePathname } from "next/navigation"
import { useRef } from "react"

type ModuleTabBarProps = {
  items: ModuleNavItem[]
  ariaLabel: string
  onItemPrefetch?: (href: string) => void
}

export function ModuleTabBar({
  items,
  ariaLabel,
  onItemPrefetch,
}: ModuleTabBarProps) {
  const pathname = usePathname()
  const activeHref = items.find((item) =>
    isModuleSectionActive(item, pathname)
  )?.href
  const visualHref = useFadingTabHref(activeHref)
  const reduceMotion = useReducedMotion() === true
  const registration = useModuleFabRegistration()
  const selection = useTabBarSelection()
  const menu = useTabBarMenu(pathname)
  const navRef = useRef<HTMLElement>(null)
  const composerSlotRef = useRef<HTMLDivElement>(null)
  const { agentChat, longPress } = useAgentChatLongPress(menu.close)

  const actions = registration?.actions ?? []
  const hasMenu = actions.length > 0
  const chatOpen = agentChat.available && agentChat.isOpen
  const selecting = selection !== null
  const menuOpen =
    !selecting && hasMenu && !chatOpen && menu.menuOpenPath === pathname
  const showSelectionOnDesktop = selecting && !chatOpen

  useTabBarDock({
    chatOpen,
    navRef,
    composerSlotRef,
    registerComposerSlot: agentChat.registerComposerSlot,
    setDockHeight: agentChat.setDockHeight,
  })
  useDismissOnEscape(menuOpen, menu.close)

  if (items.length === 0) {
    return null
  }

  const columnCount = actions.length >= 4 ? 4 : Math.max(actions.length, 1)

  return (
    <>
      <TabBarBackdrop
        open={menuOpen}
        reduceMotion={reduceMotion}
        onClose={menu.close}
      />

      <nav
        ref={navRef}
        aria-label={ariaLabel}
        className={cn(
          "pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
          !showSelectionOnDesktop && "md:hidden",
          chatOpen && "z-[80]"
        )}
      >
        <div
          className={cn(
            "pointer-events-auto flex max-w-full min-w-0 items-end gap-2",
            chatOpen && "w-full justify-center"
          )}
        >
          {chatOpen ? (
            <TabBarComposerSlot slotRef={composerSlotRef} />
          ) : (
            <>
              <TabBarCapsules
                selection={selection}
                items={items}
                activeHref={activeHref}
                visualHref={visualHref}
                menuOpen={menuOpen}
                actions={actions}
                menuLabel={registration?.label ?? "Acciones"}
                columnCount={columnCount}
                reduceMotion={reduceMotion}
                onItemPrefetch={onItemPrefetch}
                onMenuAction={menu.close}
              />
              <TabBarRightControl
                selection={selection}
                hasMenu={hasMenu}
                menuLabel={registration?.label ?? "Acciones"}
                menuOpen={menuOpen}
                progress={longPress.progress}
                handlers={longPress.handlers}
                reduceMotion={reduceMotion}
                agentAvailable={agentChat.available}
                onLaunchAgent={agentChat.launch}
                onToggleMenu={() => {
                  if (longPress.consumeSuppressedClick()) {
                    return
                  }
                  menu.toggle()
                }}
              />
            </>
          )}
        </div>
      </nav>
    </>
  )
}
