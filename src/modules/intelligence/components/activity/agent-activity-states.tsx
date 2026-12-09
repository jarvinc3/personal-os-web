"use client"

import { HistoryIcon, XIcon } from "lucide-react"

import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EMPTY_COMPACT_CLASS_NAME,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

const LOADING_ROWS = [0, 1, 2]

export function AgentActivityLoading() {
  return (
    <div className="flex flex-col gap-2 p-2" aria-label="Cargando actividad">
      {LOADING_ROWS.map((row) => (
        <Skeleton key={row} className="h-16 w-full rounded-xl" />
      ))}
    </div>
  )
}

type AgentActivityEmptyProps = {
  filtered: boolean
  onClearFilters: () => void
}

export function AgentActivityEmpty({
  filtered,
  onClearFilters,
}: AgentActivityEmptyProps) {
  return (
    <Empty className={EMPTY_COMPACT_CLASS_NAME}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <HistoryIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>
          {filtered
            ? "Nada con estos filtros"
            : "El agente todavía no hizo cambios"}
        </EmptyTitle>
        <EmptyDescription>
          {filtered
            ? "Prueba con otro módulo o estado."
            : "Cuando el agente aplique una acción, aparecerá aquí con su antes y después."}
        </EmptyDescription>
      </EmptyHeader>
      {filtered ? (
        <EmptyContent>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onClearFilters}
          >
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Quitar filtros
          </Button>
        </EmptyContent>
      ) : null}
    </Empty>
  )
}

type AgentActivityErrorProps = {
  onRetry: () => void
  isRetrying: boolean
}

export function AgentActivityError({
  onRetry,
  isRetrying,
}: AgentActivityErrorProps) {
  return (
    <ErrorState
      message="No se pudo cargar la actividad del agente."
      onRetry={onRetry}
      isRetrying={isRetrying}
    />
  )
}
