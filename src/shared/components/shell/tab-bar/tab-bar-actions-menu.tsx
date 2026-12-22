"use client"

import type { ModuleFabAction } from "@/src/shared/components/fab/module-fab-context"
import { cn } from "@/src/shared/lib/utils"
import { motion } from "framer-motion"

import { TAB_BAR_EASE, TAB_BAR_FADE_DURATION } from "./tab-bar-motion"
import { TAB_BAR_ACTION_TONES } from "./tab-bar-tones"

type TabBarActionsMenuProps = {
  actions: readonly ModuleFabAction[]
  label: string
  columnCount: number
  reduceMotion: boolean
  onAction: () => void
}

export function TabBarActionsMenu({
  actions,
  label,
  columnCount,
  reduceMotion,
  onAction,
}: TabBarActionsMenuProps) {
  return (
    <motion.div
      key="shortcuts"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{
        duration: reduceMotion ? 0 : TAB_BAR_FADE_DURATION,
        ease: TAB_BAR_EASE,
      }}
      role="group"
      aria-label={label}
      className="grid w-full gap-2 p-2"
      style={{
        gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
      }}
    >
      {actions.map((action) => (
        <button
          key={action.label}
          type="button"
          disabled={action.disabled}
          onClick={() => {
            if (action.disabled) {
              return
            }
            action.onClick()
            onAction()
          }}
          className={cn(
            "flex min-h-16 min-w-16 flex-col items-center justify-center gap-1 rounded-2xl px-0.5 py-2 text-center text-[10px] leading-tight disabled:opacity-40 [&_svg]:size-5",
            TAB_BAR_ACTION_TONES[action.color] ?? "bg-muted text-foreground"
          )}
        >
          {action.icon}
          <span className="truncate text-center text-xs font-semibold">
            {action.label}
          </span>
        </button>
      ))}
    </motion.div>
  )
}
