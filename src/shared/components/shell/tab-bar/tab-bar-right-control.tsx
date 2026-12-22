"use client"

import type { HoldProgressHandlers } from "@/src/shared/hooks/use-hold-progress"
import {
  TAB_BAR_EASE,
  TAB_BAR_FADE_DURATION,
} from "@/src/shared/components/shell/tab-bar/tab-bar-motion"
import {
  TabBarAgentButton,
  TabBarMenuButton,
  TabBarSelectionExitButton,
} from "@/src/shared/components/shell/tab-bar/tab-bar-trigger"
import type { TabBarSelectionMode } from "@/src/shared/context/tab-bar-context"
import { AnimatePresence, motion } from "framer-motion"
import type { ReactNode } from "react"

type TabBarRightControlProps = {
  selection: TabBarSelectionMode | null
  hasMenu: boolean
  menuLabel: string
  menuOpen: boolean
  progress: number
  handlers: HoldProgressHandlers
  reduceMotion: boolean
  onToggleMenu: () => void
  agentAvailable: boolean
  onLaunchAgent: () => void
}

/** El botón circular de la derecha: atajos, agente o la X de la selección. */
export function TabBarRightControl({
  selection,
  hasMenu,
  menuLabel,
  menuOpen,
  progress,
  handlers,
  reduceMotion,
  onToggleMenu,
  agentAvailable,
  onLaunchAgent,
}: TabBarRightControlProps) {
  const fade = {
    duration: reduceMotion ? 0 : TAB_BAR_FADE_DURATION,
    ease: TAB_BAR_EASE,
  }
  const enter = reduceMotion ? false : { opacity: 0, scale: 0.85 }
  const exit = reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }

  let control: ReactNode = null
  if (selection) {
    control = (
      <motion.div
        key="selection-exit"
        layout
        initial={enter}
        animate={{ opacity: 1, scale: 1 }}
        exit={exit}
        transition={fade}
        className="shrink-0"
      >
        <TabBarSelectionExitButton
          disabled={selection.exitDisabled}
          onExit={selection.onExit}
        />
      </motion.div>
    )
  } else if (hasMenu) {
    control = (
      <motion.div
        key="menu"
        layout
        initial={enter}
        animate={{ opacity: 1, scale: 1 }}
        exit={exit}
        transition={fade}
        className="shrink-0"
      >
        <TabBarMenuButton
          label={menuLabel}
          menuOpen={menuOpen}
          progress={progress}
          handlers={handlers}
          reduceMotion={reduceMotion}
          onToggle={onToggleMenu}
        />
      </motion.div>
    )
  } else if (agentAvailable) {
    control = (
      <motion.div
        key="agent"
        layout
        initial={enter}
        animate={{ opacity: 1, scale: 1 }}
        exit={exit}
        transition={fade}
        className="shrink-0"
      >
        <TabBarAgentButton onLaunch={onLaunchAgent} />
      </motion.div>
    )
  }

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {control}
    </AnimatePresence>
  )
}
