"use client"

import { BrainCircuitIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { AgentMemoryDeleteDialog } from "@/src/modules/intelligence/components/memories/agent-memory-delete-dialog"
import { AgentMemoryEditSheet } from "@/src/modules/intelligence/components/memories/agent-memory-edit-sheet"
import { buildAgentMemoryActions } from "@/src/modules/intelligence/components/memories/agent-memory-actions"
import { AgentMemoryRow } from "@/src/modules/intelligence/components/memories/agent-memory-row"
import { INTELLIGENCE_SHEET_KEYS } from "@/src/modules/intelligence/constants/sheet-keys"
import { useAgentMemories } from "@/src/modules/intelligence/hooks/memories/use-agent-memories"
import { groupAgentMemories } from "@/src/modules/intelligence/lib/memories/agent-memories"
import type { AgentMemory } from "@/src/modules/intelligence/types/memories.types"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import { ItemGroup } from "@/src/shared/components/ui/item"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

export function AgentMemoriesSection() {
  const memoriesQuery = useAgentMemories()
  const memorySheet = useSheetParam(INTELLIGENCE_SHEET_KEYS.memory)
  const [deleting, setDeleting] = useState<AgentMemory | null>(null)

  const memories = memoriesQuery.data ?? []
  const groups = useMemo(() => groupAgentMemories(memories), [memories])
  const editing =
    memories.find((memory) => memory.id === memorySheet.sheetId) ?? null

  return (
    <div className="flex flex-col gap-4">
      <p className="px-1 text-xs leading-relaxed text-muted-foreground">
        Lo que el agente recuerda de ti, por app. Solo guarda un dato cuando lo
        confirmas en el chat, y puedes editarlo o borrarlo cuando quieras. Los
        que no usa desde hace seis meses llevan «Sin usar»; siguen activos.
      </p>

      {memoriesQuery.isPending ? (
        <div className="flex flex-col gap-2" aria-label="Cargando datos">
          <Skeleton className="h-14 w-full rounded-2xl" />
          <Skeleton className="h-14 w-full rounded-2xl" />
        </div>
      ) : memoriesQuery.isError ? (
        <ErrorState
          message="No se pudieron cargar los datos que el agente recuerda."
          onRetry={() => void memoriesQuery.refetch()}
          isRetrying={memoriesQuery.isFetching}
        />
      ) : groups.length === 0 ? (
        <Empty className="rounded-2xl border border-border bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BrainCircuitIcon aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>El agente no recuerda nada todavía</EmptyTitle>
            <EmptyDescription>
              Cuando te proponga guardar un dato en el chat y lo confirmes,
              aparecerá aquí.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        groups.map((group) => (
          <section
            key={group.slug ?? "general"}
            className="flex flex-col gap-2"
          >
            {group.slug === null ? (
              <div className="flex min-w-0 flex-col gap-0.5 px-1">
                <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  {group.label}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Datos que no pertenecen a una app concreta.
                </p>
              </div>
            ) : (
              <h2 className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {group.label}
              </h2>
            )}
            <ItemGroup>
              {group.memories.map((memory) => (
                <RowActionSurface
                  key={memory.id}
                  className="overflow-hidden border border-border bg-card"
                  actions={buildAgentMemoryActions({
                    onEdit: () => memorySheet.setOpen(true, memory.id),
                    onDelete: () => setDeleting(memory),
                  })}
                >
                  <AgentMemoryRow memory={memory} />
                </RowActionSurface>
              ))}
            </ItemGroup>
          </section>
        ))
      )}

      {editing ? (
        <AgentMemoryEditSheet
          open={memorySheet.open}
          memory={editing}
          onOpenChange={memorySheet.setOpen}
        />
      ) : null}

      <AgentMemoryDeleteDialog
        memory={deleting}
        onOpenChange={(open) => {
          if (!open) {
            setDeleting(null)
          }
        }}
      />
    </div>
  )
}
