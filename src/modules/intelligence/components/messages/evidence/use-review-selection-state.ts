"use client"

import { useState } from "react"

import {
  REVIEW_SELECTION_MAX_MESSAGES,
  toggleReviewSelection,
} from "@/src/modules/intelligence/lib/review/review-selection"

/** Selección de correos para verificar en lote. */
export function useReviewSelectionState() {
  const [selectionMode, setSelectionMode] = useState(false)
  const [selectedMessageIds, setSelectedMessageIds] = useState<string[]>([])

  function resetSelection() {
    setSelectedMessageIds([])
    setSelectionMode(false)
  }

  function toggleSelection(messageId: string) {
    setSelectedMessageIds((current) =>
      toggleReviewSelection(current, messageId, REVIEW_SELECTION_MAX_MESSAGES)
    )
  }

  function startSelectionWith(messageId: string) {
    setSelectionMode(true)
    setSelectedMessageIds((current) =>
      current.includes(messageId)
        ? current
        : toggleReviewSelection(
            current,
            messageId,
            REVIEW_SELECTION_MAX_MESSAGES
          )
    )
  }

  function toggleSelectionMode() {
    if (selectionMode) {
      setSelectedMessageIds([])
    }
    setSelectionMode(!selectionMode)
  }

  return {
    selectionMode,
    selectedMessageIds,
    resetSelection,
    toggleSelection,
    startSelectionWith,
    toggleSelectionMode,
  }
}
