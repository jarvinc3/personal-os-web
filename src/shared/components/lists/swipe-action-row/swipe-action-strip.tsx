"use client"

import { motion, type MotionValue } from "framer-motion"
import type { LucideIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"

/** Una acción rápida que se revela al deslizar la fila. */
export type SwipeAction = {
  readonly id: string
  readonly label: string
  readonly icon: LucideIcon
  readonly destructive?: boolean
  readonly disabled?: boolean
  readonly onSelect: () => void
}

type SwipeActionStripProps = {
  actions: readonly SwipeAction[]
  /** Cerrada, la tira no se puede alcanzar ni con el foco ni con el lector. */
  isOpen: boolean
  /** Recorta la tira a la franja que deja ver la fila al desplazarse. */
  revealClip: MotionValue<string>
}

/** Las acciones detrás de la fila, alineadas a la derecha. */
export function SwipeActionStrip({
  actions,
  isOpen,
  revealClip,
}: SwipeActionStripProps) {
  return (
    <motion.div
      data-swipe-actions=""
      inert={!isOpen}
      aria-hidden={!isOpen}
      style={{ clipPath: revealClip }}
      className="absolute inset-y-0 right-0 flex items-stretch overflow-hidden rounded-2xl"
    >
      {actions.map((action) => {
        const Icon = action.icon
        return (
          <Button
            key={action.id}
            type="button"
            variant={action.destructive ? "destructive" : "secondary"}
            disabled={action.disabled}
            onClick={action.onSelect}
            className="h-full w-24 flex-col gap-1 rounded-none px-1 text-[11px] leading-tight"
          >
            <Icon aria-hidden="true" className="size-4 shrink-0" />
            <span className="truncate">{action.label}</span>
          </Button>
        )
      })}
    </motion.div>
  )
}
