"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { INTELLIGENCE_SHEET_KEYS } from "@/src/modules/intelligence/constants/sheet-keys"
import { useReviewGroups } from "@/src/modules/intelligence/hooks/review/use-review-groups"
import {
  resolveReviewGroupsSectionState,
  reviewGroupBatchResultLines,
  reviewGroupKey,
} from "@/src/modules/intelligence/lib/review/review-groups"
import type {
  AiReviewGroup,
  AiReviewGroupVerificationInput,
  AiReviewGroupVerificationResult,
} from "@/src/modules/intelligence/types/intelligence.types"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { resolveInfiniteListErrorState } from "@/src/shared/lib/feedback/infinite-list-error"

type AppliedBatch = {
  groupKey: string
  verification: AiReviewGroupVerificationResult
}

export function useReviewGroupsSection({ enabled }: { enabled: boolean }) {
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
  const errorState = resolveInfiniteListErrorState({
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

  return {
    groupsQuery,
    batchMutation,
    groups,
    sheetOpen,
    selectedGroup,
    sheetVerification,
    sectionState,
    errorState,
    hasNextPage: Boolean(hasNextPage),
    isFetchingNextPage,
    loadMore,
    openGroup,
    closeSheet,
    applyBatch,
  }
}
