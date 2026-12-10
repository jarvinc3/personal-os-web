"use client"

import { useQueries } from "@tanstack/react-query"
import { useEffect, useMemo, useState } from "react"

import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { FINANCE_SEARCH_DEBOUNCE_MS } from "@/src/modules/finance/shared/constants/timings"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { allTransactionsQueryOptions } from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { groupTransactionsByMonth } from "@/src/modules/finance/shared/lib/ledger/timeline/group-transactions-by-month"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { mergeTransactionsById } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type { FinanceTransactionType } from "@/src/modules/finance/shared/types/entities.types"
import type { FlowFilter } from "@/src/modules/finance/transactions/components/transactions-list/instrument-movements-filter-sheet"
import { useUserTimeZone } from "@/src/modules/settings/hooks/use-user-time-zone"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

export type FinanceMovementsSource = {
  accountId?: string
  cardId?: string
}

type InstrumentMovementsInput = {
  enabled: boolean
  display: FinanceMoneyDisplay
  sources: readonly FinanceMovementsSource[]
}

export function useInstrumentMovements({
  enabled,
  display,
  sources,
}: InstrumentMovementsInput) {
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [flow, setFlow] = useState<FlowFilter>("ALL")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const { open: filtersOpen, setOpen: setFiltersOpen } = useSheetParam(
    FINANCE_SHEET_KEYS.instrumentMovementsFilters
  )
  const timeZone = useUserTimeZone()

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim())
    }, FINANCE_SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [search])

  const filters = useMemo(
    () => ({
      type: flow === "ALL" ? undefined : (flow as FinanceTransactionType),
      search: debouncedSearch || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    }),
    [flow, debouncedSearch, dateFrom, dateTo]
  )

  const movementQueries = useQueries({
    queries: sources.map((source) => ({
      ...allTransactionsQueryOptions(
        {
          ...filters,
          accountId: source.accountId,
          cardId: source.cardId,
        },
        timeZone
      ),
      enabled: enabled && sources.length > 0,
    })),
  })
  const movements = useMemo(
    () =>
      mergeTransactionsById(movementQueries.map((query) => query.data ?? [])),
    [movementQueries]
  )
  const categoriesQuery = useCategories(enabled)
  const categories = useMemo(
    () => categoriesQuery.data ?? [],
    [categoriesQuery.data]
  )
  const groups = useMemo(
    () => groupTransactionsByMonth(movements, display.locale),
    [movements, display.locale]
  )
  const filtersActive = flow !== "ALL" || Boolean(dateFrom || dateTo)
  const queryNarrowed = Boolean(search.trim()) || filtersActive
  const isPending = movementQueries.some((query) => query.isPending)
  const error = movementQueries.find((query) => query.error)?.error ?? null
  const loadErrorMessage = error ? financeLoadErrorMessage(error) : null
  const isRetrying = movementQueries.some((query) => query.isFetching)
  const retryMovements = () => {
    for (const query of movementQueries) {
      void query.refetch()
    }
  }

  return {
    search,
    setSearch,
    flow,
    setFlow,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    filtersOpen,
    setFiltersOpen,
    categories,
    groups,
    filtersActive,
    queryNarrowed,
    isPending,
    loadErrorMessage,
    isRetrying,
    retryMovements,
    showToolbar: queryNarrowed || movements.length > 0,
    isEmpty: !loadErrorMessage && movements.length === 0,
  }
}
