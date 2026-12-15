"use client"

import type { ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { XIcon, type LucideIcon } from "lucide-react"

import { selectionCountLabel } from "./lib/selection-action-bar"
import { Button } from "@/src/shared/components/ui/button"

const EASE = [0.22, 1, 0.36, 1] as const

/** Una acción de la barra, con su icono y su nombre. */
export type SelectionAction = {
  readonly id: string
  readonly label: string
  readonly icon: LucideIcon
  readonly disabled?: boolean
  readonly onSelect: () => void
}

/** Un dato extra de la selección, como el pendiente de los cobros. */
export type SelectionDetail = {
  readonly label: string
  readonly value: ReactNode
}

export type SelectionSummary = {
  readonly count: number
  readonly detail?: SelectionDetail
}

export type SelectionActionBarProps = {
  selection: SelectionSummary
  actions: readonly SelectionAction[]
  /** Sale del modo selección y vacía la selección. */
  onClear: () => void
  /** Bloquea la salida mientras una tanda está en curso. */
  clearDisabled?: boolean
}

/**
 * La barra flotante de una selección: aparece al elegir el primer elemento,
 * cuenta cuántos hay y ofrece las acciones de esa lista. Flota fija sobre el
 * contenido, por encima de la barra de pestañas en móvil, con la misma
 * superficie y animación que ella. La pantalla que la usa deja un relleno
 * inferior mientras hay selección para que no tape la última fila.
 */
export function SelectionActionBar({
  selection,
  actions,
  onClear,
  clearDisabled = false,
}: SelectionActionBarProps) {
  const reduceMotion = useReducedMotion() === true
  const duration = reduceMotion ? 0 : 0.2
  const isVisible = selection.count > 0

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-40 flex justify-center px-2 md:bottom-0 md:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <AnimatePresence initial={false}>
        {isVisible ? (
          <motion.div
            key="selection-actions"
            role="region"
            aria-label="Acciones de la selección"
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
            transition={{ duration, ease: EASE }}
            className="pointer-events-auto flex w-[min(30rem,100%)] items-center gap-2 rounded-[28px] bg-muted px-2 py-2 shadow-lg ring-1 ring-border"
          >
            <p aria-live="polite" className="min-w-0 flex-1 px-1.5">
              <span className="block truncate text-sm font-semibold">
                {selectionCountLabel(selection.count)}
              </span>
              {selection.detail ? (
                <span className="block truncate text-xs text-muted-foreground">
                  {selection.detail.label}{" "}
                  <span className="text-foreground tabular-nums">
                    {selection.detail.value}
                  </span>
                </span>
              ) : null}
            </p>

            <div className="flex shrink-0 items-center gap-1.5">
              {actions.map((action) => {
                const Icon = action.icon
                return (
                  <Button
                    key={action.id}
                    type="button"
                    size="sm"
                    disabled={action.disabled}
                    onClick={action.onSelect}
                  >
                    <Icon aria-hidden="true" />
                    <span className="hidden sm:inline">{action.label}</span>
                  </Button>
                )
              })}
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Salir de la selección"
                disabled={clearDisabled}
                onClick={onClear}
              >
                <XIcon aria-hidden="true" />
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
