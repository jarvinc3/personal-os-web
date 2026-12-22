"use client"

import { PlusIcon, SearchIcon, StoreIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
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
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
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
import { MerchantEditSheet } from "@/src/modules/finance/merchants"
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
  /** Devuelve el comercio u origen recién creado; si falta, se usa `onSelect`. */
  onCreated?: (merchant: FinanceMerchant) => void
}

type MerchantPickerCopy = {
  title: string
  description: string
  searchLabel: string
}

const COPY_BY_KIND: Record<FinanceMerchantKind, MerchantPickerCopy> = {
  MERCHANT: {
    title: "Elegir comercio",
    description: "Elige uno de la lista o crea un comercio nuevo.",
    searchLabel: "Buscar comercio",
  },
  ORIGIN: {
    title: "Elegir origen",
    description: "Elige uno de la lista o crea un origen nuevo.",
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

const CREATE_LABELS = {
  MERCHANT: "Nuevo comercio",
  ORIGIN: "Nuevo origen",
} satisfies Record<FinanceMerchantKind, string>

function MerchantPickerSearch({
  searchLabel,
  search,
  onSearchChange,
}: {
  searchLabel: string
  search: string
  onSearchChange: (value: string) => void
}) {
  return (
    <div className="sticky -top-5 z-10 bg-background pt-3 pb-1">
      <Field className="gap-0.5">
        <InputGroup className="h-10 min-h-10 overflow-hidden px-1">
          <InputGroupAddon align="inline-start">
            <SearchIcon className="text-muted-foreground" />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar"
            aria-label={searchLabel}
            autoComplete="off"
          />
        </InputGroup>
      </Field>
    </div>
  )
}

function MerchantPickerCreateFooter({
  kind,
  onCreate,
}: {
  kind: FinanceMerchantKind
  onCreate: () => void
}) {
  return (
    <DrawerFooter className={SHEET_FOOTER_CLASS}>
      <Button type="button" className="flex-1" onClick={onCreate}>
        <PlusIcon className="size-4 shrink-0" aria-hidden="true" />
        {CREATE_LABELS[kind]}
      </Button>
    </DrawerFooter>
  )
}

function MerchantPickerCreateSheet({
  kind,
  open,
  onClose,
  onCreated,
}: {
  kind: FinanceMerchantKind
  open: boolean
  onClose: () => void
  onCreated: (merchant: FinanceMerchant) => void
}) {
  return (
    <MerchantEditSheet
      mode="create"
      kind={kind}
      categoryPicker="local"
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          onClose()
        }
      }}
      merchant={null}
      onCreated={onCreated}
    />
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
  onCreated,
}: MerchantPickerSheetProps) {
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [creating, setCreating] = useState(false)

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
      setCreating(false)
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

  function handleCreated(merchant: FinanceMerchant) {
    setCreating(false)
    if (onCreated) {
      onCreated(merchant)
    } else {
      onSelect(merchant)
    }
    onOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title={copy.title}
          description={copy.description}
          onClose={() => onOpenChange(false)}
        />
        <SheetBody>
          <MerchantPickerSearch
            searchLabel={copy.searchLabel}
            search={search}
            onSearchChange={setSearch}
          />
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
        {kind ? (
          <MerchantPickerCreateFooter
            kind={kind}
            onCreate={() => setCreating(true)}
          />
        ) : null}
      </DrawerContent>
      {kind ? (
        <MerchantPickerCreateSheet
          kind={kind}
          open={open && creating}
          onClose={() => setCreating(false)}
          onCreated={handleCreated}
        />
      ) : null}
    </Drawer>
  )
}
