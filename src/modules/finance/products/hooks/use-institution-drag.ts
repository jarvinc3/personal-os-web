"use client"

import {
  animate,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
  type Transition,
} from "framer-motion"
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react"

import {
  clampWalletDragOffset,
  classifyWalletGesture,
  resolveWalletDragAxis,
  walletGestureDelta,
  type WalletDragAxisDecision,
} from "@/src/modules/finance/shared/lib/instruments/wallet/wallet-gesture"

const WALLET_SPRING_STIFFNESS = 320
const WALLET_SPRING_DAMPING = 30
const WALLET_SPRING_BOUNCE_DAMPING = 17

type DragGesture = {
  pointerId: number
  startX: number
  startY: number
  axis: WalletDragAxisDecision
}

type PointerSessionInput = {
  gesture: DragGesture
  onSwipeStart: () => void
  onOffset: (offsetX: number) => void
  onFinish: (gesture: DragGesture, offsetX: number) => void
}

function trackWalletDragPointer({
  gesture,
  onSwipeStart,
  onOffset,
  onFinish,
}: PointerSessionInput): () => void {
  const move = (event: PointerEvent): void => {
    if (event.pointerId !== gesture.pointerId || gesture.axis === "reject") {
      return
    }
    if (gesture.axis === "pending") {
      const decision = resolveWalletDragAxis(
        event.clientX - gesture.startX,
        event.clientY - gesture.startY
      )
      if (decision === "pending") {
        return
      }
      gesture.axis = decision
      if (decision === "reject") {
        return
      }
      onSwipeStart()
    }
    onOffset(clampWalletDragOffset(event.clientX - gesture.startX))
  }
  const up = (event: PointerEvent): void => {
    if (event.pointerId !== gesture.pointerId) {
      return
    }
    if (gesture.axis === "drag") {
      onOffset(clampWalletDragOffset(event.clientX - gesture.startX))
    }
    onFinish(gesture, event.clientX - gesture.startX)
  }
  const cancel = (event: PointerEvent): void => {
    if (event.pointerId === gesture.pointerId) {
      onFinish(gesture, 0)
    }
  }
  window.addEventListener("pointermove", move)
  window.addEventListener("pointerup", up)
  window.addEventListener("pointercancel", cancel)
  return () => {
    window.removeEventListener("pointermove", move)
    window.removeEventListener("pointerup", up)
    window.removeEventListener("pointercancel", cancel)
  }
}

type InstitutionDragInput = {
  bouncing: boolean
  onCycle: (delta: number) => void
}

export type InstitutionDragModel = {
  isDragging: boolean
  dragOffset: MotionValue<number>
  startDrag: (event: ReactPointerEvent<HTMLDivElement>) => void
  resetClickSuppression: () => void
  suppressClick: (event: MouseEvent<HTMLDivElement>) => void
}

/**
 * Arrastre horizontal de la pila y el carrusel, compartido por todas las cards.
 * El gesto se decide al eje horizontal tras un umbral; el click que dispara el
 * puntero al soltar se suprime en el contenedor, caiga en la card que caiga.
 */
export function useInstitutionDrag({
  bouncing,
  onCycle,
}: InstitutionDragInput): InstitutionDragModel {
  const [isDragging, setIsDragging] = useState(false)
  const reduceMotion = useReducedMotion() === true
  const dragOffset = useMotionValue(0)
  const gestureRef = useRef<DragGesture | null>(null)
  const pointerCleanupRef = useRef<(() => void) | null>(null)
  const suppressClickRef = useRef(false)

  const stopTracking = useCallback(() => {
    pointerCleanupRef.current?.()
    pointerCleanupRef.current = null
  }, [])

  useEffect(() => stopTracking, [stopTracking])

  const settleDrag = useCallback(
    (offsetX: number) => {
      const delta = walletGestureDelta(classifyWalletGesture(offsetX))
      const transition: Transition = reduceMotion
        ? { duration: 0 }
        : {
            type: "spring",
            stiffness: WALLET_SPRING_STIFFNESS,
            damping: bouncing
              ? WALLET_SPRING_BOUNCE_DAMPING
              : WALLET_SPRING_DAMPING,
          }
      void animate(dragOffset, 0, transition)
      if (delta !== 0) {
        onCycle(delta)
      }
    },
    [bouncing, dragOffset, onCycle, reduceMotion]
  )

  const finishGesture = useCallback(
    (gesture: DragGesture, offsetX: number) => {
      stopTracking()
      gestureRef.current = null
      setIsDragging(false)
      if (gesture.axis !== "drag") {
        return
      }
      settleDrag(offsetX)
    },
    [settleDrag, stopTracking]
  )

  const startDrag = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.button !== 0 || gestureRef.current) {
        return
      }
      const gesture: DragGesture = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        axis: "pending",
      }
      gestureRef.current = gesture
      pointerCleanupRef.current = trackWalletDragPointer({
        gesture,
        onSwipeStart: () => {
          suppressClickRef.current = true
          setIsDragging(true)
          dragOffset.stop()
        },
        onOffset: (offsetX) => dragOffset.set(offsetX),
        onFinish: finishGesture,
      })
    },
    [dragOffset, finishGesture]
  )

  const resetClickSuppression = useCallback(() => {
    suppressClickRef.current = false
  }, [])

  const suppressClick = useCallback((event: MouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) {
      return
    }
    suppressClickRef.current = false
    event.preventDefault()
    event.stopPropagation()
  }, [])

  return {
    isDragging,
    dragOffset,
    startDrag,
    resetClickSuppression,
    suppressClick,
  }
}
