"use client"

import { SearchIcon, StoreIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Field } from "@/src/shared/components/ui/field"
import {
  Item,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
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
  /** Sin tipo, lista comercios y orígenes juntos. */
  kind?: FinanceMerchantKind
  display: FinanceMoneyDisplay
  selectedId?: string | null
  onSelect: (merchant: FinanceMerchant) => void
  /** Fila opcional para volver a «todos». */
  none?: { label: string; onSelect: () => void }
}

type MerchantPickerCopy = {
  title: string
  description: string
  searchLabel: string
}

const COPY_BY_KIND: Record<FinanceMerchantKind, MerchantPickerCopy> = {
  MERCHANT: {
    title: "Elegir comercio",
    description: "Elige uno existente o escribe uno nuevo.",
    searchLabel: "Buscar comercio",
  },
  ORIGIN: {
    title: "Elegir origen",
    description: "Elige uno existente o escribe uno nuevo.",
    searchLabel: "Buscar origen",
  },
}

const COPY_ALL: MerchantPickerCopy = {
  title: "Elegir comercio u origen",
  description: "Elige un comercio u origen existente.",
  searchLabel: "Buscar comercio u origen",
}

function copyFor(kind?: FinanceMerchantKind): MerchantPickerCopy {
  if (!kind) {
    return COPY_ALL
  }
  return COPY_BY_KIND[kind]
}

function MerchantNoneRow({
  label,
  onSelect,
}: {
  label: string
  onSelect: () => void
}) {
  return (
    <Item
      render={<button type="button" onClick={onSelect} />}
      className="gap-3 bg-card px-3 py-3"
    >
      <ItemMedia className="text-muted-foreground">
        <StoreIcon className="size-4" aria-hidden />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="w-full">{label}</ItemTitle>
      </ItemContent>
    </Item>
  )
}

export function MerchantPickerSheet({
  open,
  onOpenChange,
  kind,
  display,
  selectedId = null,
  onSelect,
  none,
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
    ...(kind ? { kind } : {}),
    search: debouncedSearch.trim() || undefined,
  })
  const categories = useCategories(open).data ?? []
  const items = infiniteListItems(listQuery.data).filter(
    (merchant) => !kind || merchant.kind === undefined || merchant.kind === kind
  )
  const isLoading = listQuery.isPending && !listQuery.data
  const copy = copyFor(kind)

  function choose(merchant: FinanceMerchant) {
    onSelect(merchant)
    onOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader title={copy.title} description={copy.description} />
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
                  aria-label={copy.searchLabel}
                  autoComplete="off"
                />
              </InputGroup>
            </Field>
          </div>
          {none ? (
            <MerchantNoneRow
              label={none.label}
              onSelect={() => {
                none.onSelect()
                onOpenChange(false)
              }}
            />
          ) : null}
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
