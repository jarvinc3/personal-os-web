"use client"

import type { MotionValue } from "framer-motion"
import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react"

import { useInstitutionDrag } from "@/src/modules/finance/products/hooks/use-institution-drag"
import type { InstitutionStackItem } from "@/src/modules/finance/shared/lib/accounts/institution-stack"

type InstitutionDeckInput = {
  items: readonly InstitutionStackItem[]
  frontIndex: number
  showCycleChrome: boolean
  bouncing: boolean
  onCycle: (delta: number) => void
  onSelect: (item: InstitutionStackItem) => void
}

export type InstitutionDeckModel = {
  trackWidth: number
  isDragging: boolean
  isPending: boolean
  dragOffset: MotionValue<number>
  dragTargetKey: string | null
  measureDeck: (node: HTMLDivElement | null) => void
  openItem: (item: InstitutionStackItem) => void
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void
  startDrag: (event: ReactPointerEvent<HTMLDivElement>, itemKey: string) => void
  resetClickSuppression: () => void
  suppressClick: (event: MouseEvent<HTMLDivElement>) => void
}

export function useInstitutionDeck({
  items,
  frontIndex,
  showCycleChrome,
  bouncing,
  onCycle,
  onSelect,
}: InstitutionDeckInput): InstitutionDeckModel {
  const deckRef = useRef<HTMLDivElement | null>(null)
  const [trackWidth, setTrackWidth] = useState(0)
  const [isPending, startTransition] = useTransition()
  const drag = useInstitutionDrag({ bouncing, onCycle })

  const measureDeck = useCallback((node: HTMLDivElement | null) => {
    deckRef.current = node
    if (node) {
      setTrackWidth(node.clientWidth)
    }
  }, [])

  useEffect(() => {
    const node = deckRef.current
    if (!node) {
      return
    }
    const observer = new ResizeObserver(() => setTrackWidth(node.clientWidth))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  function openItem(item: InstitutionStackItem): void {
    startTransition(() => onSelect(item))
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (!showCycleChrome) {
      return
    }
    if (event.key === "ArrowRight") {
      event.preventDefault()
      onCycle(1)
      return
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      onCycle(-1)
      return
    }
    if (event.key !== "Enter" && event.key !== " ") {
      return
    }
    if (event.target !== event.currentTarget) {
      return
    }
    event.preventDefault()
    const frontItem = items[frontIndex]
    if (frontItem) {
      openItem(frontItem)
    }
  }

  return {
    trackWidth,
    isDragging: drag.isDragging,
    isPending,
    dragOffset: drag.dragOffset,
    dragTargetKey: drag.dragTargetKey,
    measureDeck,
    openItem,
    onKeyDown,
    startDrag: drag.startDrag,
    resetClickSuppression: drag.resetClickSuppression,
    suppressClick: drag.suppressClick,
  }
}
