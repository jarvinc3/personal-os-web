"use client"

import { useAgentChatLongPress } from "@/src/shared/components/agent-chat/use-agent-chat-long-press"
import { useModuleFabRegistration } from "@/src/shared/components/fab/module-fab-context"
import { TabBarActionsMenu } from "@/src/shared/components/shell/tab-bar/tab-bar-actions-menu"
import { TabBarBackdrop } from "@/src/shared/components/shell/tab-bar/tab-bar-backdrop"
import { TabBarComposerSlot } from "@/src/shared/components/shell/tab-bar/tab-bar-composer-slot"
import { TabBarTabs } from "@/src/shared/components/shell/tab-bar/tab-bar-tabs"
import {
  TabBarAgentButton,
  TabBarMenuButton,
} from "@/src/shared/components/shell/tab-bar/tab-bar-trigger"
import { useDismissOnEscape } from "@/src/shared/components/shell/tab-bar/use-dismiss-on-escape"
import { useFadingTabHref } from "@/src/shared/components/shell/tab-bar/use-fading-tab-href"
import { useTabBarDock } from "@/src/shared/components/shell/tab-bar/use-tab-bar-dock"
import { useTabBarMenu } from "@/src/shared/components/shell/tab-bar/use-tab-bar-menu"
import { isModuleSectionActive } from "@/src/shared/lib/nav/module-nav-active"
import { cn } from "@/src/shared/lib/utils"
import type { ModuleNavItem } from "@/src/shared/types/module-nav.types"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { usePathname } from "next/navigation"
import { useRef } from "react"

type ModuleTabBarProps = {
  items: ModuleNavItem[]
  ariaLabel: string
  onItemPrefetch?: (href: string) => void
}

const EASE = [0.22, 1, 0.36, 1] as const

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
  const menu = useTabBarMenu(pathname)
  const navRef = useRef<HTMLElement>(null)
  const composerSlotRef = useRef<HTMLDivElement>(null)
  const { agentChat, longPress } = useAgentChatLongPress(menu.close)

  const actions = registration?.actions ?? []
  const hasMenu = actions.length > 0
  const chatOpen = agentChat.available && agentChat.isOpen
  const menuOpen = hasMenu && !chatOpen && menu.menuOpenPath === pathname
  const fade = { duration: reduceMotion ? 0 : 0.2, ease: EASE }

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
          "pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden",
          chatOpen && "z-[80]"
        )}
      >
        <div
          className={cn(
            "pointer-events-auto flex items-end gap-2",
            chatOpen && "w-full justify-center"
          )}
        >
          {chatOpen ? (
            <TabBarComposerSlot slotRef={composerSlotRef} />
          ) : (
            <>
              <motion.div
                layout
                transition={{ layout: fade }}
                style={{ borderRadius: 28 }}
                className={cn(
                  "overflow-hidden bg-muted shadow-lg ring-1 ring-border",
                  menuOpen && "w-[min(22rem,calc(100vw-5rem))]"
                )}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {menuOpen ? (
                    <TabBarActionsMenu
                      actions={actions}
                      label={registration?.label ?? "Acciones"}
                      columnCount={columnCount}
                      reduceMotion={reduceMotion}
                      onAction={menu.close}
                    />
                  ) : (
                    <TabBarTabs
                      items={items}
                      activeHref={activeHref}
                      visualHref={visualHref}
                      reduceMotion={reduceMotion}
                      onItemPrefetch={onItemPrefetch}
                    />
                  )}
                </AnimatePresence>
              </motion.div>

              {hasMenu ? (
                <TabBarMenuButton
                  label={registration?.label ?? "Acciones"}
                  menuOpen={menuOpen}
                  progress={longPress.progress}
                  handlers={longPress.handlers}
                  reduceMotion={reduceMotion}
                  onToggle={() => {
                    if (longPress.consumeSuppressedClick()) {
                      return
                    }
                    menu.toggle()
                  }}
                />
              ) : agentChat.available ? (
                <TabBarAgentButton onLaunch={agentChat.launch} />
              ) : null}
            </>
          )}
        </div>
      </nav>
    </>
  )
}
