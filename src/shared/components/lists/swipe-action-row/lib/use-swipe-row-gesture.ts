"use client"

import {
  animate,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion"
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react"

import {
  clampSwipeRowOffset,
  resolveSwipeRowDecision,
  shouldOpenSwipeRow,
  swipeRowActionsWidth,
  SWIPE_ROW_VELOCITY_STALE_MS,
  type SwipeRowDecision,
} from "./swipe-row"

const EASE = [0.22, 1, 0.36, 1] as const

/** Dónde queda la fila cuando el gesto termina. */
export type SwipeRowPosition = "open" | "closed"

type SwipeGesture = {
  pointerId: number
  startX: number
  startY: number
  baseX: number
  currentX: number
  lastX: number
  lastTime: number
  velocityX: number
  axis: SwipeRowDecision
  actionCount: number
}

type PointerSessionInput = {
  gesture: SwipeGesture
  onSwipeStart: () => void
  onOffset: (offsetX: number) => void
  onFinish: (gesture: SwipeGesture, releasedAt: number) => void
  onCancel: (gesture: SwipeGesture) => void
}

function trackSwipeRowPointer({
  gesture,
  onSwipeStart,
  onOffset,
  onFinish,
  onCancel,
}: PointerSessionInput): () => void {
  const move = (event: PointerEvent): void => {
    if (event.pointerId !== gesture.pointerId || gesture.axis === "reject") {
      return
    }
    if (gesture.axis === "pending") {
      const decision = resolveSwipeRowDecision(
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
    const elapsed = event.timeStamp - gesture.lastTime
    if (elapsed > 0) {
      gesture.velocityX = (event.clientX - gesture.lastX) / elapsed
    }
    gesture.lastX = event.clientX
    gesture.lastTime = event.timeStamp
    const rawOffset = gesture.baseX + (event.clientX - gesture.startX)
    const clamped = clampSwipeRowOffset(rawOffset, gesture.actionCount)
    gesture.currentX = clamped
    onOffset(clamped)
  }
  const up = (event: PointerEvent): void => {
    if (event.pointerId !== gesture.pointerId) {
      return
    }
    if (gesture.axis === "swipe") {
      const rawOffset = gesture.baseX + (event.clientX - gesture.startX)
      gesture.currentX = clampSwipeRowOffset(rawOffset, gesture.actionCount)
      onOffset(gesture.currentX)
    }
    onFinish(gesture, event.timeStamp)
  }
  const cancel = (event: PointerEvent): void => {
    if (event.pointerId === gesture.pointerId) {
      onCancel(gesture)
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

type SwipeRowOffsetModel = {
  containerRef: RefObject<HTMLDivElement | null>
  isOpen: boolean
  settle: (position: SwipeRowPosition) => void
  translateX: MotionValue<number>
  revealClip: MotionValue<string>
}

function useSwipeRowOffset(actionCount: number): SwipeRowOffsetModel {
  const [isOpen, setIsOpen] = useState(false)
  const reduceMotion = useReducedMotion() === true
  const translateX = useMotionValue(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const actionsWidth = swipeRowActionsWidth(actionCount)
  const revealClip = useTransform(translateX, (value) => {
    const revealed = Math.min(Math.max(-value, 0), actionsWidth)
    return `inset(0 0 0 ${actionsWidth - revealed}px)`
  })
  const settle = useCallback(
    (position: SwipeRowPosition) => {
      setIsOpen(position === "open")
      void animate(translateX, position === "open" ? -actionsWidth : 0, {
        duration: reduceMotion ? 0 : 0.2,
        ease: EASE,
      })
    },
    [actionsWidth, reduceMotion, translateX]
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
  return { containerRef, isOpen, settle, translateX, revealClip }
}

export function useSwipeRowGesture(actionCount: number): SwipeRowOffsetModel & {
  handlePointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void
  handleClickCapture: (event: MouseEvent<HTMLDivElement>) => void
  resetSwipeFlag: () => void
} {
  const { containerRef, isOpen, settle, translateX, revealClip } =
    useSwipeRowOffset(actionCount)
  const actionsWidth = swipeRowActionsWidth(actionCount)
  const gestureRef = useRef<SwipeGesture | null>(null)
  const pointerCleanupRef = useRef<(() => void) | null>(null)
  const didSwipeRef = useRef(false)
  const stopTracking = useCallback(() => {
    pointerCleanupRef.current?.()
    pointerCleanupRef.current = null
  }, [])
  useEffect(() => stopTracking, [stopTracking])

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    if (event.button !== 0 || gestureRef.current) {
      return
    }
    if (containerRef.current?.closest("[data-tab-swipe]")) {
      return
    }
    const startOffset = isOpen ? -actionsWidth : 0
    const gesture: SwipeGesture = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      baseX: startOffset,
      currentX: startOffset,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      velocityX: 0,
      axis: "pending",
      actionCount,
    }
    gestureRef.current = gesture
    pointerCleanupRef.current = trackSwipeRowPointer({
      gesture,
      onSwipeStart: () => {
        didSwipeRef.current = true
      },
      onOffset: (offsetX) => translateX.set(offsetX),
      onFinish: (finished, releasedAt) => {
        stopTracking()
        gestureRef.current = null
        if (finished.axis !== "swipe") {
          return
        }
        const stale =
          releasedAt - finished.lastTime > SWIPE_ROW_VELOCITY_STALE_MS
        settle(
          shouldOpenSwipeRow({
            offsetX: finished.currentX,
            velocityX: stale ? 0 : finished.velocityX,
            actionCount: finished.actionCount,
          })
            ? "open"
            : "closed"
        )
      },
      onCancel: (cancelled) => {
        stopTracking()
        gestureRef.current = null
        if (cancelled.axis !== "swipe") {
          return
        }
        settle(cancelled.baseX < 0 ? "open" : "closed")
      },
    })
  }

  function handleClickCapture(event: MouseEvent<HTMLDivElement>): void {
    if (didSwipeRef.current) {
      didSwipeRef.current = false
      event.preventDefault()
      event.stopPropagation()
      return
    }
    if (!isOpen) {
      return
    }
    event.preventDefault()
    event.stopPropagation()
    settle("closed")
  }

  function resetSwipeFlag(): void {
    didSwipeRef.current = false
  }

  return {
    containerRef,
    isOpen,
    settle,
    translateX,
    revealClip,
    handlePointerDown,
    handleClickCapture,
    resetSwipeFlag,
  }
}
