"use client"

import { useState } from "react"

import {
  parseConfidencePercent,
  toConfidencePercent,
} from "@/src/modules/intelligence/lib/review/review-filter-confidence"
import {
  patchReviewQueueDraft,
  reviewQueueDatePatch,
  REVIEW_QUEUE_FILTER_DEFAULTS,
  type ReviewQueueFilters,
} from "@/src/modules/intelligence/lib/review/review-queue-filters"

type ReviewFiltersDraftOptions = {
  filters: ReviewQueueFilters
  onApply: (patch: Partial<ReviewQueueFilters>) => void
}

/** Borrador de la hoja: se aplica con Aplicar y se descarta al cerrar. */
export function useReviewFiltersDraft({
  filters,
  onApply,
}: ReviewFiltersDraftOptions) {
  const [draft, setDraft] = useState(filters)
  const [confidenceMin, setConfidenceMin] = useState(
    toConfidencePercent(filters.confidenceMin)
  )
  const [confidenceMax, setConfidenceMax] = useState(
    toConfidencePercent(filters.confidenceMax)
  )
  const [confidenceError, setConfidenceError] = useState<string | null>(null)

  function patchDraft(patch: Partial<ReviewQueueFilters>) {
    setDraft((current) => patchReviewQueueDraft(current, patch))
  }

  function changeDate(field: "dateFrom" | "dateTo", day: string) {
    setDraft((current) =>
      patchReviewQueueDraft(current, reviewQueueDatePatch(field, day, current))
    )
  }

  function clearDraft() {
    setDraft({ ...REVIEW_QUEUE_FILTER_DEFAULTS, tab: filters.tab })
    setConfidenceMin("")
    setConfidenceMax("")
    setConfidenceError(null)
  }

  function applyDraft() {
    const min = parseConfidencePercent(confidenceMin)
    const max = parseConfidencePercent(confidenceMax)
    if (min === undefined || max === undefined) {
      setConfidenceError("Usa un porcentaje entre 0 y 100")
      return
    }
    setConfidenceError(null)
    onApply({ ...draft, confidenceMin: min, confidenceMax: max })
  }

  return {
    draft,
    patchDraft,
    changeDate,
    clearDraft,
    applyDraft,
    confidenceMin,
    confidenceMax,
    confidenceError,
    setConfidenceMin,
    setConfidenceMax,
  }
}
