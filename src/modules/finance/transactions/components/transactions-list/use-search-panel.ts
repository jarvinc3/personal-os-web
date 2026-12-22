"use client"

import { useEffect, useId, useState } from "react"

import { useTransactionSearch } from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import { FINANCE_SEARCH_DEBOUNCE_MS } from "@/src/modules/finance/shared/constants/timings"

type SearchPanelInput = {
  enabled: boolean
  open: boolean
}

export function useSearchPanel({ enabled, open }: SearchPanelInput) {
  const listId = useId()
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const resultsQuery = useTransactionSearch(enabled && open, debouncedSearch)
  const items = resultsQuery.data?.items ?? []
  const trimmedSearch = search.trim()
  const showResults = trimmedSearch.length > 0
  const isDebouncing = showResults && trimmedSearch !== debouncedSearch

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(trimmedSearch)
    }, FINANCE_SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [trimmedSearch])

  useEffect(() => {
    if (!open) {
      // La búsqueda vive mientras la paleta está abierta; al cerrar se limpia
      // para que al reabrir no vuelvan el texto ni resultados viejos.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearch("")
      setDebouncedSearch("")
    }
  }, [open])

  function clearSearch() {
    setSearch("")
    setDebouncedSearch("")
  }

  return {
    listId,
    search,
    setSearch,
    debouncedSearch,
    resultsQuery,
    items,
    showResults,
    isDebouncing,
    clearSearch,
  }
}

export type TransactionSearchPanel = ReturnType<typeof useSearchPanel>
