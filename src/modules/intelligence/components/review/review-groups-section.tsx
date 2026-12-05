"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { ReviewGroupBatchSheet } from "@/src/modules/intelligence/components/review/review-group-batch-sheet"
import { INTELLIGENCE_SHEET_KEYS } from "@/src/modules/intelligence/constants/sheet-keys"
import { useReviewGroups } from "@/src/modules/intelligence/hooks/use-review-groups"
import {
  canBatchReviewGroup,
  countLabel,
  resolveReviewGroupsSectionState,
  reviewGroupBatchResultLines,
  reviewGroupKey,
  reviewGroupSamples,
  type ReviewGroupSample,
} from "@/src/modules/intelligence/lib/review/review-groups"
import type {
  AiReviewGroup,
  AiReviewGroupVerificationInput,
  AiReviewGroupVerificationResult,
} from "@/src/modules/intelligence/types/intelligence.types"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { InfiniteListErrorFooter } from "@/src/shared/components/feedback/infinite-list-error-footer"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { resolveInfiniteListErrorState } from "@/src/shared/lib/feedback/infinite-list-error"
import {
  AlertCircle,
  ChevronRightIcon,
  Layers3,
  Mail,
  RotateCcw,
  Tags,
  Unplug,
} from "lucide-react"

type ReviewGroupsSectionProps = {
  enabled: boolean
  onOpenMessage: (messageId: string) => void
}

type AppliedBatch = {
  groupKey: string
  verification: AiReviewGroupVerificationResult
}

export function ReviewGroupsSection({
  enabled,
  onOpenMessage,
}: ReviewGroupsSectionProps) {
  const { groupsQuery, batchMutation } = useReviewGroups(enabled)
  const {
    open: sheetOpen,
    sheetId,
    setOpen: setSheetOpen,
  } = useSheetParam(INTELLIGENCE_SHEET_KEYS.reviewGroup)
  const [appliedBatch, setAppliedBatch] = useState<AppliedBatch | null>(null)
  const groups = useMemo(
    () => groupsQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [groupsQuery.data?.pages]
  )
  const { fetchNextPage, hasNextPage, isFetchingNextPage } = groupsQuery
  const groupsErrorState = resolveInfiniteListErrorState({
    hasError: groupsQuery.isError,
    itemCount: groups.length,
  })
  const selectedGroup =
    groups.find((group) => reviewGroupKey(group) === sheetId) ?? null
  const sectionState = resolveReviewGroupsSectionState({
    enabled,
    isPending: groupsQuery.isPending,
    isError: groupsQuery.isError,
    groupCount: groups.length,
  })
  const sheetVerification =
    appliedBatch !== null && appliedBatch.groupKey === sheetId
      ? appliedBatch.verification
      : null
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  useEffect(() => {
    if (!sheetOpen || groupsQuery.isPending) {
      return
    }
    if (selectedGroup || sheetVerification) {
      return
    }
    setSheetOpen(false)
  }, [
    groupsQuery.isPending,
    selectedGroup,
    setSheetOpen,
    sheetOpen,
    sheetVerification,
  ])

  function openGroup(group: AiReviewGroup) {
    setAppliedBatch(null)
    setSheetOpen(true, reviewGroupKey(group))
  }

  function closeSheet(open: boolean) {
    if (batchMutation.isPending) {
      return
    }
    if (!open) {
      setAppliedBatch(null)
    }
    setSheetOpen(open)
  }

  async function applyBatch(input: AiReviewGroupVerificationInput) {
    try {
      const verification = await batchMutation.mutateAsync(input)
      setAppliedBatch({ groupKey: reviewGroupKey(input), verification })
      appToast.success({
        text1: "Lote verificado",
        text2: reviewGroupBatchResultLines(verification).join(" · "),
      })
    } catch (error) {
      appToast.error({
        text1: "No se pudo aplicar el lote",
        text2: error instanceof Error ? error.message : "Inténtalo otra vez.",
      })
    }
  }

  if (sectionState === "disconnected") {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Unplug aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>Conecta Gmail para revisar</EmptyTitle>
          <EmptyDescription>
            Los grupos aparecen cuando hay correos importados de una cuenta
            conectada.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {sectionState === "loading" ? (
        <div className="flex flex-col gap-2 p-2" aria-label="Cargando grupos">
          <span className="text-xs text-muted-foreground">
            Cargando grupos…
          </span>
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : sectionState === "error" ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <AlertCircle aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>No se pudieron cargar los grupos</EmptyTitle>
            <EmptyDescription>
              Tu correo ya importado se conserva.
            </EmptyDescription>
          </EmptyHeader>
          <Button type="button" onClick={() => void groupsQuery.refetch()}>
            <RotateCcw data-icon="inline-start" /> Reintentar
          </Button>
        </Empty>
      ) : sectionState === "empty" ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Layers3 aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>No hay grupos pendientes</EmptyTitle>
            <EmptyDescription>
              Los correos nuevos aparecerán aquí agrupados por remitente y
              plantilla.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          {groups.map((group) => (
            <ReviewGroupRow
              key={reviewGroupKey(group)}
              group={group}
              onTag={() => openGroup(group)}
              onOpenMessage={onOpenMessage}
            />
          ))}
          {groupsErrorState === "inline" ? (
            <InfiniteListErrorFooter
              title="No se pudieron cargar más grupos"
              isRetrying={isFetchingNextPage}
              onRetry={loadMore}
            />
          ) : (
            <InfiniteListSentinel
              hasNextPage={Boolean(hasNextPage)}
              isFetchingNextPage={isFetchingNextPage}
              onLoadMore={loadMore}
            />
          )}
        </>
      )}

      <ReviewGroupBatchSheet
        open={sheetOpen}
        onOpenChange={closeSheet}
        group={selectedGroup}
        result={sheetVerification}
        pending={batchMutation.isPending}
        pendingVerdict={
          batchMutation.isPending ? batchMutation.variables?.verdict : undefined
        }
        onApply={(input) => void applyBatch(input)}
      />
    </div>
  )
}

function ReviewGroupRow({
  group,
  onTag,
  onOpenMessage,
}: {
  group: AiReviewGroup
  onTag: () => void
  onOpenMessage: (messageId: string) => void
}) {
  const canBatch = canBatchReviewGroup(group)
  const samples = reviewGroupSamples(group)

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card/50">
      <div className="flex w-full items-stretch">
        <Item
          variant="plain"
          className="min-w-0 flex-1"
          render={
            canBatch ? <button type="button" onClick={onTag} /> : undefined
          }
        >
          <ItemMedia variant="icon">
            <Layers3 />
          </ItemMedia>
          <ItemContent>
            <ItemTitle className="line-clamp-2 break-words">
              {group.fromAddress}
            </ItemTitle>
            <ItemDescription className="truncate text-xs">
              {countLabel(group.total, "correo", "correos")}
            </ItemDescription>
          </ItemContent>
          {canBatch ? (
            <ItemActions>
              <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
            </ItemActions>
          ) : null}
        </Item>
        <div className="flex shrink-0 items-center pr-2">
          <div className="flex flex-col items-end gap-2">
            <div className="flex flex-wrap justify-end gap-1">
              <Badge variant="secondary">
                {countLabel(group.pending, "pendiente", "pendientes")}
              </Badge>
              {group.pendingHoldout > 0 ? (
                <Badge variant="warning">
                  {countLabel(group.pendingHoldout, "HOLDOUT", "HOLDOUT")}
                </Badge>
              ) : null}
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onTag}
              disabled={!canBatch}
            >
              <Tags data-icon="inline-start" /> Etiquetar
            </Button>
            {canBatch ? null : (
              <span className="text-xs text-muted-foreground">
                Solo HOLDOUT: revisa uno a uno
              </span>
            )}
          </div>
        </div>
      </div>
      {samples.length > 0 ? (
        <ReviewGroupSamples samples={samples} onOpenMessage={onOpenMessage} />
      ) : null}
    </div>
  )
}

function ReviewGroupSamples({
  samples,
  onOpenMessage,
}: {
  samples: ReviewGroupSample[]
  onOpenMessage: (messageId: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-1 border-t border-border/60 px-2 py-1.5">
      {samples.map((sample, index) => {
        const messageId = sample.messageId
        if (!messageId) {
          return (
            <span
              key={`${sample.subject}-${index}`}
              className="truncate px-1.5 py-0.5 text-xs text-muted-foreground"
            >
              {sample.subject || "(sin asunto)"}
            </span>
          )
        }
        return (
          <Button
            key={`${messageId}-${index}`}
            type="button"
            size="xs"
            variant="ghost"
            className="max-w-full justify-start"
            onClick={() => onOpenMessage(messageId)}
          >
            <Mail data-icon="inline-start" />
            <span className="truncate">{sample.subject || "(sin asunto)"}</span>
          </Button>
        )
      })}
    </div>
  )
}
