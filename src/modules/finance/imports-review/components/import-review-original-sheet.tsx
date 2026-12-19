"use client"

import { SearchIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { filterReversalOriginals } from "@/src/modules/finance/imports-review/lib/reversal-originals"
import { ImportReviewOriginalResults } from "@/src/modules/finance/imports-review/components/import-review-original-results"
import { PickerCancelFooter } from "@/src/modules/finance/shared/components/pickers/picker-cancel-footer"
import { useInfiniteFinanceList } from "@/src/modules/finance/shared/hooks/query/use-infinite-finance-list"
import {
  FINANCE_LIST_PAGE_SIZE,
  infiniteListItems,
} from "@/src/modules/finance/shared/lib/query/finance-query-options"
import { toUserWallClock } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  FINANCE_TRANSACTIONS_QUERY_KEY,
  type FinancePaginated,
} from "@/src/modules/finance/shared/types/api.types"
import type {
  FinanceCategory,
  FinanceTransaction,
  ImportReviewCandidate,
} from "@/src/modules/finance/shared/types/entities.types"
import { useUserTimeZone } from "@/src/modules/settings/hooks/use-user-time-zone"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"
import { Field } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"

type ImportReviewOriginalSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  candidate: ImportReviewCandidate
  categories: readonly FinanceCategory[]
  display: FinanceMoneyDisplay
  onSelect: (transaction: FinanceTransaction) => void
}

/**
 * Selector del gasto confirmado al que pertenece un reverso. La búsqueda va al
 * API y el filtro de moneda y monto replica lo que el back exige para enlazar.
 */
export function ImportReviewOriginalSheet({
  open,
  onOpenChange,
  candidate,
  categories,
  display,
  onSelect,
}: ImportReviewOriginalSheetProps) {
  const [search, setSearch] = useState("")
  const timeZone = useUserTimeZone()
  const trimmedSearch = search.trim()
  const query = useInfiniteFinanceList<FinancePaginated<FinanceTransaction>>({
    queryKey: [
      ...FINANCE_TRANSACTIONS_QUERY_KEY,
      "import-review-originals",
      trimmedSearch,
      timeZone,
    ],
    endpoint: API_ENDPOINTS.FINANCE.TRANSACTIONS,
    params: {
      limit: FINANCE_LIST_PAGE_SIZE,
      type: "DEBIT",
      status: "CONFIRMED",
      search: trimmedSearch,
    },
    select: (data) => ({
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        items: page.items.map((transaction) =>
          toUserWallClock(transaction, timeZone)
        ),
      })),
    }),
    enabled: open,
  })

  useEffect(() => {
    if (!open) {
      // La hoja puede cerrarse por ruta sin pasar por el handler local.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearch("")
    }
  }, [open])

  function choose(transaction: FinanceTransaction) {
    onSelect(transaction)
    onOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader title="Movimiento original" />
        <SheetBody>
          <Field className="gap-0.5">
            <InputGroup className="h-10 min-h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <SearchIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar comercio o descripción"
                aria-label="Buscar movimiento original"
                autoComplete="off"
              />
            </InputGroup>
          </Field>

          <ImportReviewOriginalResults
            transactions={filterReversalOriginals(
              infiniteListItems(query.data),
              candidate
            )}
            categories={categories}
            display={display}
            state={{
              isPending: query.isPending,
              isError: query.isError,
              isFetching: query.isFetching,
              isFetchingNextPage: query.isFetchingNextPage,
              hasNextPage: query.hasNextPage,
              error: query.error,
            }}
            onRetry={() => void query.refetch()}
            onLoadMore={() => void query.fetchNextPage()}
            onSelect={choose}
          />
        </SheetBody>
        <PickerCancelFooter onCancel={() => onOpenChange(false)} />
      </DrawerContent>
    </Drawer>
  )
}
