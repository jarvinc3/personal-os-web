import type { AiAnalysisRunSummary } from "@/src/modules/intelligence/types/intelligence.types"
import {
  analysisRunModeLabel,
  analysisRunStatusLabel,
} from "@/src/modules/intelligence/lib/usage/analysis-labels"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { Button } from "@/src/shared/components/ui/button"
import { cn } from "@/src/shared/lib/utils"
import { formatDateTime } from "@/src/shared/lib/format/date-format"
import { Check, Clock3, GitCompareArrows, RotateCcw } from "lucide-react"

import { formatRunMetrics } from "./ai-evidence-run-metrics"

type AiEvidenceRunRowProps = {
  run: AiAnalysisRunSummary
  isLast: boolean
  selected: boolean
  reevaluating: boolean
  locale: string
  onToggleSelect: () => void
  onReevaluate: () => void
}

export function AiEvidenceRunRow({
  run,
  isLast,
  selected,
  reevaluating,
  locale,
  onToggleSelect,
  onReevaluate,
}: AiEvidenceRunRowProps) {
  return (
    <div className="flex items-center gap-2 rounded-lg border px-2">
      <div className="min-w-0 flex-1">
        <Item
          variant="plain"
          className={cn(!isLast && "border-b border-border/60")}
        >
          <ItemMedia variant="icon">
            <Clock3 />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{`${analysisRunModeLabel(run.mode)} · ${analysisRunStatusLabel(run.status)}`}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <ItemValue className="max-w-[45vw] truncate text-xs md:max-w-[20rem] md:text-right">
              {`Proceso ${run.pipelineVersion} · ${run.observationSequence} observaciones · ${run.verificationSequence} verificaciones`}
            </ItemValue>
            <span className="text-sm font-semibold tabular-nums">
              {run.completedAt
                ? formatDateTime(run.completedAt, locale)
                : "En curso"}
            </span>
          </ItemActions>
        </Item>
        {run.mode === "EVALUATE" &&
        run.metrics &&
        typeof run.metrics === "object" ? (
          <p className="px-2 pb-2 text-xs text-muted-foreground">
            {formatRunMetrics(run.metrics)}
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <Button
          type="button"
          variant={selected ? "secondary" : "ghost"}
          size="sm"
          aria-pressed={selected}
          aria-label={`Seleccionar análisis ${run.id} para comparar`}
          onClick={onToggleSelect}
        >
          {selected ? (
            <Check aria-hidden="true" />
          ) : (
            <>
              <GitCompareArrows aria-hidden="true" />
              Comparar
            </>
          )}
        </Button>
        {run.mode === "EVALUATE" && run.status === "COMPLETED" ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={reevaluating}
            onClick={onReevaluate}
          >
            <RotateCcw aria-hidden="true" />
            Reejecutar
          </Button>
        ) : null}
      </div>
    </div>
  )
}
