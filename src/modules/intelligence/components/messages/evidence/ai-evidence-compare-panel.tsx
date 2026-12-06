import type { AiRunComparison } from "@/src/modules/intelligence/types/intelligence.types"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { GitCompareArrows } from "lucide-react"

import { metricLabel } from "./ai-evidence-run-metrics"

/** Deltas de la comparación de dos análisis, en puntos porcentuales. */
export function AiEvidenceComparePanel({
  comparison,
}: {
  comparison: AiRunComparison
}) {
  return (
    <div aria-live="polite">
      <SummarySection
        title={
          comparison.comparable
            ? "Análisis comparables"
            : "Comparación no comparable"
        }
        icon={GitCompareArrows}
      >
        {comparison.warning ? (
          <p className="px-1 text-sm text-muted-foreground">
            {comparison.warning}
          </p>
        ) : null}
        {comparison.deltas ? (
          <dl className="mt-2 grid grid-cols-2 gap-2 px-1 text-sm">
            {Object.entries(comparison.deltas).map(([key, value]) => (
              <div key={key}>
                <dt className="text-muted-foreground">{metricLabel(key)}</dt>
                <dd>
                  {typeof value !== "number"
                    ? "—"
                    : `${value > 0 ? "+" : ""}${(value * 100).toFixed(1)} pp`}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </SummarySection>
    </div>
  )
}
