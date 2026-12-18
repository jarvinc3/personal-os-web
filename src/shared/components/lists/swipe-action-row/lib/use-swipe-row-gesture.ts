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
import { TAB_SWIPE_SELECTOR } from "@/src/shared/lib/interaction/tab-swipe"

const EASE = [0.22, 1, 0.36, 1] as const

/** Dónde queda la fila cuando el gesto termina. */
export type SwipeRowPosition = "open" | "closed"

type SwipeStart = {
  pointerId: number
  startX: number
  startY: number
  baseX: number
  actionCount: number
  startedAt: number
}

type SwipeOutcome = {
  axis: SwipeRowDecision
  currentX: number
  velocityX: number
  lastTime: number
  releasedAt: number
  baseX: number
  actionCount: number
}

type PointerSessionInput = {
  start: SwipeStart
  onSwipeStart: () => void
  onOffset: (offsetX: number) => void
  onFinish: (outcome: SwipeOutcome) => void
  onCancel: (outcome: SwipeOutcome) => void
}

function trackSwipeRowPointer({
  start,
  onSwipeStart,
  onOffset,
  onFinish,
  onCancel,
}: PointerSessionInput): () => void {
  let axis: SwipeRowDecision = "pending"
  let currentX = start.baseX
  let lastX = start.startX
  let lastTime = start.startedAt
  let velocityX = 0

  function snapshot(releasedAt: number): SwipeOutcome {
    return {
      axis,
      currentX,
      velocityX,
      lastTime,
      releasedAt,
      baseX: start.baseX,
      actionCount: start.actionCount,
    }
  }

  const move = (event: PointerEvent): void => {
    if (event.pointerId !== start.pointerId || axis === "reject") {
      return
    }
    if (axis === "pending") {
      const decision = resolveSwipeRowDecision(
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
      onSwipeStart()
    }
    const elapsed = event.timeStamp - lastTime
    if (elapsed > 0) {
      velocityX = (event.clientX - lastX) / elapsed
    }
    lastX = event.clientX
    lastTime = event.timeStamp
    const rawOffset = start.baseX + (event.clientX - start.startX)
    currentX = clampSwipeRowOffset(rawOffset, start.actionCount)
    onOffset(currentX)
  }
  const up = (event: PointerEvent): void => {
    if (event.pointerId !== start.pointerId) {
      return
    }
    if (axis === "swipe") {
      const rawOffset = start.baseX + (event.clientX - start.startX)
      currentX = clampSwipeRowOffset(rawOffset, start.actionCount)
      onOffset(currentX)
    }
    onFinish(snapshot(event.timeStamp))
  }
  const cancel = (event: PointerEvent): void => {
    if (event.pointerId === start.pointerId) {
      onCancel(snapshot(lastTime))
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

type SwipeRowPositionModel = {
  containerRef: RefObject<HTMLDivElement | null>
  isOpen: boolean
  settle: (position: SwipeRowPosition) => void
  translateX: MotionValue<number>
  revealClip: MotionValue<string>
}

function useSwipeRowPosition(actionsWidth: number): SwipeRowPositionModel {
  const [isOpen, setIsOpen] = useState(false)
  const reduceMotion = useReducedMotion() === true
  const translateX = useMotionValue(0)
  const containerRef = useRef<HTMLDivElement>(null)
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

export function useSwipeRowGesture(
  actionCount: number
): SwipeRowPositionModel & {
  handlePointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void
  handleClickCapture: (event: MouseEvent<HTMLDivElement>) => void
  resetSwipeFlag: () => void
} {
  const actionsWidth = swipeRowActionsWidth(actionCount)
  const { containerRef, isOpen, settle, translateX, revealClip } =
    useSwipeRowPosition(actionsWidth)
  const pointerCleanupRef = useRef<(() => void) | null>(null)
  const didSwipeRef = useRef(false)
  const stopTracking = useCallback(() => {
    pointerCleanupRef.current?.()
    pointerCleanupRef.current = null
  }, [])
  useEffect(() => stopTracking, [stopTracking])

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    if (event.button !== 0 || pointerCleanupRef.current) {
      return
    }
    if (containerRef.current?.closest(TAB_SWIPE_SELECTOR)) {
      return
    }
    const startOffset = isOpen ? -actionsWidth : 0
    pointerCleanupRef.current = trackSwipeRowPointer({
      start: {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        baseX: startOffset,
        actionCount,
        startedAt: event.timeStamp,
      },
      onSwipeStart: () => {
        didSwipeRef.current = true
      },
      onOffset: (offsetX) => translateX.set(offsetX),
      onFinish: (finished) => {
        stopTracking()
        if (finished.axis !== "swipe") {
          return
        }
        const stale =
          finished.releasedAt - finished.lastTime > SWIPE_ROW_VELOCITY_STALE_MS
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
