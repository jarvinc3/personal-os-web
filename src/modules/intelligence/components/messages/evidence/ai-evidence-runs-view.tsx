"use client"

import { useState } from "react"

import { useAiEvidence } from "@/src/modules/intelligence/hooks/review/use-ai-evidence"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import { AlertCircle, Clock3 } from "lucide-react"

import { AiEvidenceComparePanel } from "./ai-evidence-compare-panel"
import { AiEvidenceRunRow } from "./ai-evidence-run-row"
import { buildEvidenceRunActions } from "./evidence-run-actions"

export function AiEvidenceRunsView() {
  const locale = useFormatLocale()
  const { runsQuery, evaluateMutation, compareMutation } = useAiEvidence(
    true,
    "runs"
  )
  const [selectedRunIds, setSelectedRunIds] = useState<string[]>([])
  const runs = runsQuery.data ?? []

  function evaluate() {
    evaluateMutation.mutate(undefined, {
      onSuccess: () =>
        appToast.success({ text1: "Evaluación HOLDOUT completada" }),
      onError: () => appToast.error({ text1: "No se pudo evaluar HOLDOUT" }),
    })
  }

  function selectRun(runId: string) {
    setSelectedRunIds((current) => {
      if (current.includes(runId)) {
        return current.filter((id) => id !== runId)
      }
      return current.length < 2 ? [...current, runId] : [current[1], runId]
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={evaluateMutation.isPending}
          onClick={evaluate}
        >
          {evaluateMutation.isPending ? "Evaluando…" : "Evaluar HOLDOUT"}
        </Button>
        {selectedRunIds.length === 2 ? (
          <Button
            type="button"
            variant="outline"
            disabled={compareMutation.isPending}
            onClick={() =>
              compareMutation.mutate({
                firstRunId: selectedRunIds[0],
                secondRunId: selectedRunIds[1],
              })
            }
          >
            {compareMutation.isPending
              ? "Comparando…"
              : "Comparar seleccionados"}
          </Button>
        ) : null}
      </div>
      {compareMutation.data ? (
        <AiEvidenceComparePanel comparison={compareMutation.data} />
      ) : null}
      {runsQuery.isPending ? (
        <div className="flex flex-col gap-2 p-2" aria-label="Cargando runs">
          <Skeleton className="h-14 w-full" />
        </div>
      ) : runsQuery.isError ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <AlertCircle aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>No se pudieron cargar las ejecuciones</EmptyTitle>
            <EmptyDescription>
              Inténtalo de nuevo en unos momentos.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : runs.length ? (
        runs.map((run, index) => {
          const selected = selectedRunIds.includes(run.id)
          return (
            <RowActionSurface
              key={run.id}
              actions={buildEvidenceRunActions({
                run,
                selected,
                reevaluating: evaluateMutation.isPending,
                onToggleSelect: () => selectRun(run.id),
                onReevaluate: evaluate,
              })}
            >
              <AiEvidenceRunRow
                run={run}
                isLast={index === runs.length - 1}
                selected={selected}
                locale={locale}
              />
            </RowActionSurface>
          )
        })
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Clock3 aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Aún no hay ejecuciones</EmptyTitle>
            <EmptyDescription>
              Aparecerán aquí cuando se ejecute un análisis.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}
