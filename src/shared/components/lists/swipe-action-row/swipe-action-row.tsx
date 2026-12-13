"use client"

import { motion, useAnimationControls, useReducedMotion } from "framer-motion"
import {
  useCallback,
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

/** Dónde queda la fila cuando el gesto termina. */
type SwipeRowPosition = "open" | "closed"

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
  const actionsWidth = swipeRowActionsWidth(actions.length)

  const settle = useCallback(
    (position: SwipeRowPosition) => {
      setIsOpen(position === "open")
      void controls.start({
        x: position === "open" ? -actionsWidth : 0,
        transition: { duration: reduceMotion ? 0 : 0.2, ease: EASE },
      })
    },
    [actionsWidth, controls, reduceMotion]
  )

  useEffect(() => {
    if (!isOpen) {
      return
    }
    function closeOnOutside(event: PointerEvent): void {
      if (!containerRef.current?.contains(event.target as Node)) {
        settle("closed")
      }
    }
    document.addEventListener("pointerdown", closeOnOutside)
    return () => document.removeEventListener("pointerdown", closeOnOutside)
  }, [isOpen, settle])

  const revealedActions = actions.map((action) => ({
    ...action,
    onSelect: () => {
      action.onSelect()
      settle("closed")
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
      settle("closed")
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
        dragConstraints={{ left: -actionsWidth, right: 0 }}
        animate={controls}
        style={{ touchAction: "pan-y" }}
        onDragStart={() => {
          didDragRef.current = true
        }}
        onDragEnd={(_event, gesture) => {
          settle(
            shouldOpenSwipeRow({
              offsetX: gesture.offset.x,
              velocityX: gesture.velocity.x,
              actionCount: actions.length,
            })
              ? "open"
              : "closed"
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
