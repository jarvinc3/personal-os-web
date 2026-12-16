"use client"

import type { KnowledgeAdminState } from "@/src/modules/intelligence/hooks/use-knowledge-admin"
import { buildKnowledgeAdminActions } from "@/src/modules/intelligence/components/knowledge/knowledge-actions"
import { KnowledgeItemRow } from "@/src/modules/intelligence/components/knowledge/knowledge-item-row"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import {
  Ban,
  CheckCircle2,
  Clock3,
  Eye,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react"

const STATE_ICONS = {
  REVIEW_REQUIRED: Clock3,
  STABLE: CheckCircle2,
  BLOCKED: Ban,
  OBSERVED: Eye,
} as const

type KnowledgeAdminQueueProps = {
  admin: KnowledgeAdminState
}

export function KnowledgeAdminQueue({ admin }: KnowledgeAdminQueueProps) {
  if (admin.status === "loading") {
    return (
      <div
        className="flex flex-col gap-2 p-2"
        aria-label="Cargando conocimiento"
      >
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-16 w-full rounded-2xl" />
      </div>
    )
  }

  if (admin.status === "forbidden") {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ShieldAlert aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>Solo administradores</EmptyTitle>
          <EmptyDescription>
            Necesitas el rol ADMIN para ver, promover y revertir el conocimiento
            global. El conocimiento personal de otros usuarios nunca se muestra
            aquí.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  if (admin.status === "error") {
    return (
      <ErrorState
        message="No se pudo cargar la cola de conocimiento."
        onRetry={admin.retry}
        isRetrying={admin.retrying}
      />
    )
  }

  if (admin.status === "empty") {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ShieldCheck aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>Sin conocimiento global</EmptyTitle>
          <EmptyDescription>
            Todavía no hay conocimiento promovido ni pendiente de revisión.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <>
      {admin.groups.map((group) => {
        const GroupIcon = STATE_ICONS[group.state]

        return (
          <SummarySection
            key={group.state}
            title={group.title}
            subtitle={group.description}
            icon={GroupIcon}
          >
            {group.items.map((item, index) => (
              <RowActionSurface
                key={item.id}
                actions={buildKnowledgeAdminActions({
                  item,
                  onPromote: () => admin.openPromote(item),
                  onRevert: () => admin.openRevert(item),
                })}
              >
                <KnowledgeItemRow
                  item={item}
                  isLast={index === group.items.length - 1}
                  showState={false}
                />
              </RowActionSurface>
            ))}
          </SummarySection>
        )
      })}
    </>
  )
}
