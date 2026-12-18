import type { AiAnalysisRunSummary } from "@/src/modules/intelligence/types/intelligence.types"
import {
  analysisRunModeLabel,
  analysisRunStatusLabel,
} from "@/src/modules/intelligence/lib/usage/analysis-labels"
import { Badge } from "@/src/shared/components/ui/badge"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"
import { formatDateTime } from "@/src/shared/lib/format/date-format"
import { Clock3 } from "lucide-react"

import { formatRunMetrics } from "./ai-evidence-run-metrics"

type AiEvidenceRunRowProps = {
  run: AiAnalysisRunSummary
  isLast: boolean
  selected: boolean
  locale: string
}

export function AiEvidenceRunRow({
  run,
  isLast,
  selected,
  locale,
}: AiEvidenceRunRowProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-2xl border bg-card px-2",
        selected && "border-primary/40 ring-2 ring-primary/20"
      )}
    >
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
      {selected ? <Badge variant="secondary">Seleccionado</Badge> : null}
    </div>
  )
}
