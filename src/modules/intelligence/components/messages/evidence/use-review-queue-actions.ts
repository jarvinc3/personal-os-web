"use client"

import { useCallback } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import {
  clearReviewFilters,
  removeReviewFilter,
  reviewQueueFiltersHref,
  type ActiveReviewFilter,
  type ReviewQueueFilters,
} from "@/src/modules/intelligence/lib/review/review-queue-filters"
import {
  SHEET_ID_QUERY_KEY,
  SHEET_QUERY_KEY,
} from "@/src/shared/lib/interaction/sheet-navigation"

type ReviewQueueActionsOptions = {
  filters: ReviewQueueFilters
  onFiltersChange: () => void
}

/** Cambios de filtros en la URL; cada uno reinicia la selección de correos. */
export function useReviewQueueActions({
  filters,
  onFiltersChange,
}: ReviewQueueActionsOptions) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const changeFilters = useCallback(
    (patch: Partial<ReviewQueueFilters>) => {
      onFiltersChange()
      const normalizedPatch =
        patch.tab === "pending" ? { ...patch, status: "ALL" as const } : patch
      const href = reviewQueueFiltersHref(
        pathname,
        searchParams.toString(),
        normalizedPatch
      )
      if (href) {
        router.replace(href, { scroll: false })
      }
    },
    [onFiltersChange, pathname, router, searchParams]
  )

  // Aplicar cierra la hoja en la misma navegación: un `router.back()` normal
  // volvería a los filtros anteriores al abrirla.
  const applyFilters = useCallback(
    (patch: Partial<ReviewQueueFilters>) => {
      onFiltersChange()
      const base = new URLSearchParams(searchParams.toString())
      base.delete(SHEET_QUERY_KEY)
      base.delete(SHEET_ID_QUERY_KEY)
      const normalizedPatch =
        patch.tab === "pending" ? { ...patch, status: "ALL" as const } : patch
      const href = reviewQueueFiltersHref(
        pathname,
        base.toString(),
        normalizedPatch
      )
      const query = base.toString()
      router.replace(href ?? (query ? `${pathname}?${query}` : pathname), {
        scroll: false,
      })
    },
    [onFiltersChange, pathname, router, searchParams]
  )

  function removeFilter(filter: ActiveReviewFilter) {
    changeFilters(removeReviewFilter(filters, filter))
  }

  return {
    changeFilters,
    applyFilters,
    clearFilters: () => changeFilters(clearReviewFilters(filters)),
    removeFilter,
  }
}
