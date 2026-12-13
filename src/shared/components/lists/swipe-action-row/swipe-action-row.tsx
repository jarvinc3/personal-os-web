"use client"

import { motion, useAnimationControls, useReducedMotion } from "framer-motion"
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react"

import { SwipeActionStrip, type SwipeAction } from "./swipe-action-strip"
import { shouldOpenSwipeRow, swipeRowActionsWidth } from "./lib/swipe-row"
import { cn } from "@/src/shared/lib/utils"

const EASE = [0.22, 1, 0.36, 1] as const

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
 * la izquierda. La fila vuelve a su sitio si el gesto no llega, si se toca
 * fuera o si se desliza hacia la derecha; el scroll vertical sigue igual.
 */
export function SwipeActionRow({
  actions,
  children,
  className,
}: SwipeActionRowProps) {
  const [isOpen, setIsOpen] = useState(false)
  const reduceMotion = useReducedMotion() === true
  const controls = useAnimationControls()
  const containerRef = useRef<HTMLDivElement>(null)
  const didDragRef = useRef(false)
  const width = swipeRowActionsWidth(actions.length)
  const transition = { duration: reduceMotion ? 0 : 0.2, ease: EASE }

  async function settle(open: boolean): Promise<void> {
    setIsOpen(open)
    await controls.start({ x: open ? -width : 0, transition })
  }

  useEffect(() => {
    if (!isOpen) {
      return
    }
    function closeOnOutside(event: PointerEvent): void {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
        void controls.start({ x: 0, transition })
      }
    }
    document.addEventListener("pointerdown", closeOnOutside)
    return () => document.removeEventListener("pointerdown", closeOnOutside)
  })

  const revealedActions = actions.map((action) => ({
    ...action,
    onSelect: () => {
      action.onSelect()
      void settle(false)
    },
  }))

  /** Un toque cierra la fila abierta y no navega; lo que sigue a un desliz tampoco navega. */
  function handleClickCapture(event: MouseEvent<HTMLDivElement>): void {
    if (!isOpen && !didDragRef.current) {
      return
    }
    event.preventDefault()
    event.stopPropagation()
    if (isOpen) {
      void settle(false)
    }
  }

  return (
    <div
      ref={containerRef}
      className={cn("relative overflow-hidden", className)}
      onPointerDownCapture={() => {
        didDragRef.current = false
      }}
    >
      <SwipeActionStrip actions={revealedActions} isOpen={isOpen} />

      <motion.div
        drag="x"
        dragDirectionLock
        dragMomentum={false}
        dragElastic={0.04}
        dragConstraints={{ left: -width, right: 0 }}
        animate={controls}
        style={{ touchAction: "pan-y" }}
        onDragStart={() => {
          didDragRef.current = true
        }}
        onDragEnd={(_event, gesture) => {
          void settle(
            shouldOpenSwipeRow({
              offsetX: gesture.offset.x,
              velocityX: gesture.velocity.x,
              actionCount: actions.length,
            })
          )
        }}
        onClickCapture={handleClickCapture}
        className="relative z-10"
      >
        {children}
      </motion.div>
    </div>
  )
}
