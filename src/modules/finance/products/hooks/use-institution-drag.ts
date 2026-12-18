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
import { walletSpringTransition } from "@/src/modules/finance/shared/lib/instruments/wallet/wallet-stack"

type WalletDragStart = {
  pointerId: number
  startX: number
  startY: number
}

type WalletDragOutcome = {
  axis: WalletDragAxisDecision
  offsetX: number
}

type PointerSessionInput = {
  start: WalletDragStart
  onDragStart: () => void
  onOffset: (offsetX: number) => void
  onFinish: (outcome: WalletDragOutcome) => void
}

function trackWalletDragPointer({
  start,
  onDragStart,
  onOffset,
  onFinish,
}: PointerSessionInput): () => void {
  let axis: WalletDragAxisDecision = "pending"

  const move = (event: PointerEvent): void => {
    if (event.pointerId !== start.pointerId || axis === "reject") {
      return
    }
    if (axis === "pending") {
      const decision = resolveWalletDragAxis(
        event.clientX - start.startX,
        event.clientY - start.startY
      )
      if (decision === "pending") {
        return
      }
      axis = decision
      if (decision === "reject") {
        return
      }
      onDragStart()
    }
    onOffset(clampWalletDragOffset(event.clientX - start.startX))
  }
  const up = (event: PointerEvent): void => {
    if (event.pointerId !== start.pointerId) {
      return
    }
    const offsetX = event.clientX - start.startX
    if (axis === "drag") {
      onOffset(clampWalletDragOffset(offsetX))
    }
    onFinish({ axis, offsetX })
  }
  const cancel = (event: PointerEvent): void => {
    if (event.pointerId === start.pointerId) {
      onFinish({ axis, offsetX: 0 })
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
  dragTargetKey: string | null
  startDrag: (event: ReactPointerEvent<HTMLDivElement>, itemKey: string) => void
  resetClickSuppression: () => void
  suppressClick: (event: MouseEvent<HTMLDivElement>) => void
}

/**
 * Arrastre horizontal de la pila y el carrusel. En la pila solo acompaña la
 * card que se agarra; en el carrusel todas comparten el gesto. El gesto se
 * decide al eje horizontal tras un umbral; el click que dispara el puntero al
 * soltar se suprime en el contenedor, caiga en la card que caiga.
 */
export function useInstitutionDrag({
  bouncing,
  onCycle,
}: InstitutionDragInput): InstitutionDragModel {
  const [isDragging, setIsDragging] = useState(false)
  const [dragTargetKey, setDragTargetKey] = useState<string | null>(null)
  const reduceMotion = useReducedMotion() === true
  const dragOffset = useMotionValue(0)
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
        : walletSpringTransition(bouncing)
      void animate(dragOffset, 0, transition)
      if (delta !== 0) {
        onCycle(delta)
      }
    },
    [bouncing, dragOffset, onCycle, reduceMotion]
  )

  const finishGesture = useCallback(
    (outcome: WalletDragOutcome) => {
      stopTracking()
      setIsDragging(false)
      if (outcome.axis !== "drag") {
        return
      }
      settleDrag(outcome.offsetX)
    },
    [settleDrag, stopTracking]
  )

  const startDrag = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>, itemKey: string) => {
      if (event.button !== 0 || pointerCleanupRef.current) {
        return
      }
      pointerCleanupRef.current = trackWalletDragPointer({
        start: {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
        },
        onDragStart: () => {
          suppressClickRef.current = true
          setDragTargetKey(itemKey)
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
    dragTargetKey,
    startDrag,
    resetClickSuppression,
    suppressClick,
  }
}
