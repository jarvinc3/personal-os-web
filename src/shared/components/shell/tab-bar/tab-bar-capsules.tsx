"use client"

import type { ModuleFabAction } from "@/src/shared/components/fab/module-fab-context"
import { TabBarActionsMenu } from "@/src/shared/components/shell/tab-bar/tab-bar-actions-menu"
import {
  TAB_BAR_EASE,
  TAB_BAR_FADE_DURATION,
} from "@/src/shared/components/shell/tab-bar/tab-bar-motion"
import { TabBarSelectionActions } from "@/src/shared/components/shell/tab-bar/tab-bar-selection-actions"
import { TabBarTabs } from "@/src/shared/components/shell/tab-bar/tab-bar-tabs"
import type { TabBarSelectionMode } from "@/src/shared/context/tab-bar-context"
import { cn } from "@/src/shared/lib/utils"
import type { ModuleNavItem } from "@/src/shared/types/module-nav.types"
import { AnimatePresence, motion } from "framer-motion"

const CAPSULE_CLASS = "overflow-hidden bg-muted shadow-lg ring-1 ring-border"

type TabBarCapsulesProps = {
  selection: TabBarSelectionMode | null
  items: ModuleNavItem[]
  activeHref?: string
  visualHref?: string
  menuOpen: boolean
  actions: readonly ModuleFabAction[]
  menuLabel: string
  columnCount: number
  reduceMotion: boolean
  onItemPrefetch?: (href: string) => void
  onMenuAction: () => void
}

/** Intercambia pestañas/atajos y la cápsula de selección con una transición. */
export function TabBarCapsules({
  selection,
  items,
  activeHref,
  visualHref,
  menuOpen,
  actions,
  menuLabel,
  columnCount,
  reduceMotion,
  onItemPrefetch,
  onMenuAction,
}: TabBarCapsulesProps) {
  const fade = {
    duration: reduceMotion ? 0 : TAB_BAR_FADE_DURATION,
    ease: TAB_BAR_EASE,
  }
  const capsuleTransition = {
    layout: fade,
    duration: fade.duration,
    ease: TAB_BAR_EASE,
  }
  const capsuleEnter = reduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }
  const capsuleExit = reduceMotion
    ? { opacity: 0 }
    : { opacity: 0, y: 12, scale: 0.98 }

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {selection ? (
        <motion.div
          key="selection"
          layout
          initial={capsuleEnter}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={capsuleExit}
          transition={capsuleTransition}
          style={{ borderRadius: 28 }}
          className={cn(CAPSULE_CLASS, "max-w-full min-w-0")}
        >
          <TabBarSelectionActions selection={selection} />
        </motion.div>
      ) : (
        <motion.div
          key="tabs"
          layout
          initial={capsuleEnter}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={capsuleExit}
          transition={capsuleTransition}
          style={{ borderRadius: 28 }}
          className={cn(
            CAPSULE_CLASS,
            menuOpen && "w-[min(22rem,calc(100vw-5rem))]"
          )}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {menuOpen ? (
              <TabBarActionsMenu
                actions={actions}
                label={menuLabel}
                columnCount={columnCount}
                reduceMotion={reduceMotion}
                onAction={onMenuAction}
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
      )}
    </AnimatePresence>
  )
}
