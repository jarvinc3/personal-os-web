"use client"

import { useEffect, useId, useRef, useState } from "react"

import { useTransactionSearch } from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import { FINANCE_SEARCH_DEBOUNCE_MS } from "@/src/modules/finance/shared/constants/timings"

type SearchPanelInput = {
  enabled: boolean
}

export function useSearchPanel({ enabled }: SearchPanelInput) {
  const listId = useId()
  const resultsRef = useRef<HTMLDivElement>(null)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [closedFor, setClosedFor] = useState<string | null>(null)
  const open = debouncedSearch.length > 0 && closedFor !== debouncedSearch
  const resultsQuery = useTransactionSearch(enabled, debouncedSearch)
  const items = resultsQuery.data?.items ?? []
  const showPanel = open && debouncedSearch.length > 0

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim())
    }, FINANCE_SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [search])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setClosedFor(debouncedSearch)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [debouncedSearch])

  function close() {
    setClosedFor(debouncedSearch)
  }

  function reopen() {
    if (debouncedSearch.length > 0) {
      setClosedFor(null)
    }
  }

  function clearSearch() {
    setSearch("")
    setDebouncedSearch("")
    setClosedFor(null)
  }

  return {
    listId,
    resultsRef,
    search,
    setSearch,
    debouncedSearch,
    showPanel,
    resultsQuery,
    items,
    close,
    reopen,
    clearSearch,
  }
}

export type TransactionSearchPanel = ReturnType<typeof useSearchPanel>
