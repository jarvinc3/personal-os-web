"use client"

import { motion } from "framer-motion"
import type { ReactNode } from "react"

import { SwipeActionStrip, type SwipeAction } from "./swipe-action-strip"
import { useSwipeRowGesture } from "./lib/use-swipe-row-gesture"
import { cn } from "@/src/shared/lib/utils"

/** La fila admite una o dos acciones rápidas, nunca más. */
export type SwipeActions =
  readonly [SwipeAction] | readonly [SwipeAction, SwipeAction]

export type SwipeActionRowProps = {
  actions: SwipeActions
  children: ReactNode
  className?: string
}

/**
 * Una fila de lista que revela una o dos acciones rápidas al deslizarla hacia
 * la izquierda. El gesto se bloquea al eje horizontal tras un umbral claro, así
 * el scroll vertical no se interrumpe; la tira de acciones queda recortada a la
 * parte que descubre la fila, nunca visible a través de la card. La fila vuelve
 * a su sitio si el gesto no llega, si se toca fuera o si se desliza a la
 * derecha. Dentro de unas pestañas que cambian con swipe horizontal, el gesto
 * de la fila no se activa: manda la pestaña.
 */
export function SwipeActionRow({
  actions,
  children,
  className,
}: SwipeActionRowProps) {
  const {
    containerRef,
    isOpen,
    settle,
    translateX,
    revealClip,
    handlePointerDown,
    handleClickCapture,
    resetSwipeFlag,
  } = useSwipeRowGesture(actions.length)
  const revealedActions = actions.map((action) => ({
    ...action,
    onSelect: () => {
      action.onSelect()
      settle("closed")
    },
  }))

  return (
    <div
      ref={containerRef}
      className={cn("relative overflow-hidden", className)}
      onPointerDownCapture={resetSwipeFlag}
      onKeyDownCapture={resetSwipeFlag}
      onDragStart={(event) => event.preventDefault()}
    >
      <SwipeActionStrip
        actions={revealedActions}
        isOpen={isOpen}
        revealClip={revealClip}
      />

      <motion.div
        data-swipe-content=""
        style={{ touchAction: "pan-y", x: translateX }}
        onPointerDown={handlePointerDown}
        onClickCapture={handleClickCapture}
        className="relative z-10"
      >
        {children}
      </motion.div>
    </div>
  )
}
