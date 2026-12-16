import { GitCompareArrows, RotateCcw } from "lucide-react"

import type { AiAnalysisRunSummary } from "@/src/modules/intelligence/types/intelligence.types"
import type { RowAction } from "@/src/shared/components/lists/row-actions"

type EvidenceRunActionsInput = {
  run: AiAnalysisRunSummary
  selected: boolean
  reevaluating: boolean
  onToggleSelect: () => void
  onReevaluate: () => void
}

/** Las acciones de una ejecución de análisis en la lista. */
export function buildEvidenceRunActions({
  run,
  selected,
  reevaluating,
  onToggleSelect,
  onReevaluate,
}: EvidenceRunActionsInput): RowAction[] {
  const actions: RowAction[] = [
    {
      id: "compare",
      label: selected ? "Quitar de la comparación" : "Comparar",
      icon: GitCompareArrows,
      quickAction: true,
      onSelect: onToggleSelect,
    },
  ]

  if (run.mode === "EVALUATE" && run.status === "COMPLETED") {
    actions.push({
      id: "reevaluate",
      label: "Reejecutar",
      icon: RotateCcw,
      disabled: reevaluating,
      onSelect: onReevaluate,
    })
  }

  return actions
}
