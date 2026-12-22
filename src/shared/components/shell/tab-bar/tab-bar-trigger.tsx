"use client"

import { ProgressRing } from "@/src/shared/components/data-display/progress-ring"
import type { HoldProgressHandlers } from "@/src/shared/hooks/use-hold-progress"
import { motion } from "framer-motion"
import { Plus, SparklesIcon, XIcon } from "lucide-react"

type TabBarMenuButtonProps = {
  label: string
  menuOpen: boolean
  progress: number
  handlers: HoldProgressHandlers
  reduceMotion: boolean
  onToggle: () => void
}

export function TabBarMenuButton({
  label,
  menuOpen,
  progress,
  handlers,
  reduceMotion,
  onToggle,
}: TabBarMenuButtonProps) {
  return (
    <button
      type="button"
      aria-expanded={menuOpen}
      aria-label={menuOpen ? "Cerrar acciones" : label}
      onClick={onToggle}
      {...handlers}
      className="relative flex size-12 shrink-0 touch-none items-center justify-center rounded-full bg-background text-foreground shadow-lg ring-1 ring-border select-none"
    >
      {progress > 0 ? (
        <ProgressRing
          value={progress}
          size={48}
          thickness={2}
          arcClassName="stroke-primary"
          trackClassName="stroke-transparent"
          className="pointer-events-none absolute inset-0"
        />
      ) : null}
      <motion.span
        className="flex items-center justify-center"
        initial={false}
        animate={{ rotate: menuOpen ? 135 : 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.2 }}
      >
        <Plus className="size-5" />
      </motion.span>
    </button>
  )
}

export function TabBarAgentButton({ onLaunch }: { onLaunch: () => void }) {
  return (
    <button
      type="button"
      aria-label="Abrir el agente"
      onClick={onLaunch}
      className="flex size-12 shrink-0 items-center justify-center rounded-full bg-background text-foreground shadow-lg ring-1 ring-border"
    >
      <SparklesIcon className="size-5" aria-hidden />
    </button>
  )
}

type TabBarSelectionExitButtonProps = {
  disabled?: boolean
  onExit: () => void
}

/** Cancela el modo selección; comparte el círculo del botón derecho del tab bar. */
export function TabBarSelectionExitButton({
  disabled = false,
  onExit,
}: TabBarSelectionExitButtonProps) {
  return (
    <button
      type="button"
      aria-label="Salir de la selección"
      disabled={disabled}
      onClick={onExit}
      className="flex size-12 shrink-0 items-center justify-center rounded-full bg-background text-foreground shadow-lg ring-1 ring-border disabled:pointer-events-none disabled:opacity-40"
    >
      <XIcon className="size-5" aria-hidden="true" />
    </button>
  )
}
