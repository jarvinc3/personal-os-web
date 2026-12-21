"use client"

import { SearchIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Field } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"
import { PickerCancelFooter } from "@/src/modules/finance/shared/components/pickers/picker-cancel-footer"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useMerchants } from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
import { FINANCE_SEARCH_DEBOUNCE_MS } from "@/src/modules/finance/shared/constants/timings"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceMerchant,
  FinanceMerchantKind,
} from "@/src/modules/finance/shared/types/entities.types"
import { MerchantPickerResults } from "@/src/modules/finance/transactions/components/transaction-form/merchant-picker-results"

type MerchantPickerSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  kind: FinanceMerchantKind
  display: FinanceMoneyDisplay
  selectedId?: string | null
  onSelect: (merchant: FinanceMerchant) => void
}

const TITLES = {
  MERCHANT: "Elegir comercio",
  ORIGIN: "Elegir origen",
} satisfies Record<FinanceMerchantKind, string>

export function MerchantPickerSheet({
  open,
  onOpenChange,
  kind,
  display,
  selectedId = null,
  onSelect,
}: MerchantPickerSheetProps) {
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedSearch(search),
      FINANCE_SEARCH_DEBOUNCE_MS
    )
    return () => window.clearTimeout(timer)
  }, [search])

  useEffect(() => {
    if (!open) {
      // El picker se reinicia al abrirse de nuevo, igual que el de categorías.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearch("")
      setDebouncedSearch("")
    }
  }, [open])

  const listQuery = useMerchants(open, {
    kind,
    search: debouncedSearch.trim() || undefined,
  })
  const categories = useCategories(open).data ?? []
  const items = infiniteListItems(listQuery.data).filter(
    (merchant) => merchant.kind === undefined || merchant.kind === kind
  )
  const isLoading = listQuery.isPending && !listQuery.data

  function choose(merchant: FinanceMerchant) {
    onSelect(merchant)
    onOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title={TITLES[kind]}
          description="Elige uno existente o escribe uno nuevo."
        />
        <SheetBody>
          <div className="sticky -top-5 z-10 bg-background pt-3 pb-1">
            <Field className="gap-0.5">
              <InputGroup className="h-10 min-h-10 overflow-hidden px-1">
                <InputGroupAddon align="inline-start">
                  <SearchIcon className="text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupInput
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar"
                  aria-label={
                    kind === "MERCHANT" ? "Buscar comercio" : "Buscar origen"
                  }
                  autoComplete="off"
                />
              </InputGroup>
            </Field>
          </div>
          <MerchantPickerResults
            kind={kind}
            items={items}
            categories={categories}
            display={display}
            selectedId={selectedId}
            isLoading={isLoading}
            isError={listQuery.isError}
            errorMessage={
              listQuery.isError ? financeErrorMessage(listQuery.error) : null
            }
            isRetrying={listQuery.isFetching}
            search={debouncedSearch}
            hasNextPage={Boolean(listQuery.hasNextPage)}
            isFetchingNextPage={listQuery.isFetchingNextPage}
            onRetry={() => void listQuery.refetch()}
            onLoadMore={() => void listQuery.fetchNextPage()}
            onSelect={choose}
          />
        </SheetBody>
        <PickerCancelFooter onCancel={() => onOpenChange(false)} />
      </DrawerContent>
    </Drawer>
  )
}
