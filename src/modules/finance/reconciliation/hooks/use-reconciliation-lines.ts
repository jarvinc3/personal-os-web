"use client"

import { useState } from "react"

import {
  EMPTY_RECONCILIATION_LINE,
  reconciliationLinePayloads,
  reconciliationLinesFromSuggestion,
  reconciliationLinesMatchDifference,
  reconciliationLinesTotal,
} from "@/src/modules/finance/shared/lib/reconciliation/reconciliation"
import type { FinanceReconciliationLineDraft } from "@/src/modules/finance/shared/types/entities.types"

type ReconciliationLinesInput = {
  suggestion: readonly FinanceReconciliationLineDraft[] | undefined
  difference: number | null
}

export function useReconciliationLines({
  suggestion,
  difference,
}: ReconciliationLinesInput) {
  const [editedLines, setEditedLines] = useState<
    FinanceReconciliationLineDraft[] | null
  >(null)
  const lines =
    editedLines ?? reconciliationLinesFromSuggestion(suggestion ?? [])
  const total = reconciliationLinesTotal(lines)
  const matches = reconciliationLinesMatchDifference(lines, difference)
  const needsLines = difference !== null && difference !== 0

  function update(
    index: number,
    next: Partial<FinanceReconciliationLineDraft>
  ): void {
    setEditedLines(
      lines.map((line, position) =>
        position === index ? { ...line, ...next } : line
      )
    )
  }

  return {
    lines,
    total,
    matches,
    needsLines,
    update,
    add: () => setEditedLines([...lines, { ...EMPTY_RECONCILIATION_LINE }]),
    remove: (index: number) =>
      setEditedLines(lines.filter((_, position) => position !== index)),
    payloads: () => (needsLines ? reconciliationLinePayloads(lines) : []),
  }
}
