"use client"

import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react"

import type { InstitutionStackItem } from "@/src/modules/finance/shared/lib/accounts/institution-stack"

type InstitutionDeckInput = {
  items: readonly InstitutionStackItem[]
  frontIndex: number
  showCycleChrome: boolean
  onCycle: (delta: number) => void
  onSelect: (item: InstitutionStackItem) => void
}

export type InstitutionDeckModel = {
  trackWidth: number
  isDragging: boolean
  isPending: boolean
  measureDeck: (node: HTMLDivElement | null) => void
  setDragging: (dragging: boolean) => void
  openItem: (item: InstitutionStackItem) => void
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void
}

export function useInstitutionDeck({
  items,
  frontIndex,
  showCycleChrome,
  onCycle,
  onSelect,
}: InstitutionDeckInput): InstitutionDeckModel {
  const deckRef = useRef<HTMLDivElement | null>(null)
  const [trackWidth, setTrackWidth] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [isPending, startTransition] = useTransition()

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
    isDragging,
    isPending,
    measureDeck,
    setDragging: setIsDragging,
    openItem,
    onKeyDown,
  }
}
