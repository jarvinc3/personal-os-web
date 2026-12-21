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
  resetKey: string
}

type EditedLines = {
  key: string
  lines: FinanceReconciliationLineDraft[] | null
}

export function useReconciliationLines({
  suggestion,
  difference,
  resetKey,
}: ReconciliationLinesInput) {
  const [edited, setEdited] = useState<EditedLines>({
    key: resetKey,
    lines: null,
  })
  if (edited.key !== resetKey) {
    setEdited({ key: resetKey, lines: null })
  }
  const editedLines = edited.key === resetKey ? edited.lines : null
  const lines =
    editedLines ?? reconciliationLinesFromSuggestion(suggestion ?? [])
  const total = reconciliationLinesTotal(lines)
  const matches = reconciliationLinesMatchDifference(lines, difference)
  const needsLines = difference !== null && difference !== 0

  function setLines(nextLines: FinanceReconciliationLineDraft[]): void {
    setEdited({ key: resetKey, lines: nextLines })
  }

  function update(
    index: number,
    next: Partial<FinanceReconciliationLineDraft>
  ): void {
    setLines(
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
    add: () => setLines([...lines, { ...EMPTY_RECONCILIATION_LINE }]),
    remove: (index: number) =>
      setLines(lines.filter((_, position) => position !== index)),
    payloads: () => (needsLines ? reconciliationLinePayloads(lines) : []),
  }
}
