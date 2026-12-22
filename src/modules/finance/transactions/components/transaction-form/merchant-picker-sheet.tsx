"use client"

import { PlusIcon, StoreIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useMerchants } from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
import { FINANCE_SEARCH_DEBOUNCE_MS } from "@/src/modules/finance/shared/constants/timings"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { PickerKindTabs } from "@/src/modules/finance/shared/components/pickers/shared/picker-kind-tabs"
import { PickerSearchField } from "@/src/modules/finance/shared/components/pickers/shared/picker-search-field"
import type {
  FinanceMerchant,
  FinanceMerchantKind,
} from "@/src/modules/finance/shared/types/entities.types"
import { MerchantEditSheet } from "@/src/modules/finance/merchants"
import { MerchantPickerResults } from "@/src/modules/finance/transactions/components/transaction-form/merchant-picker-results"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import {
  Item,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

type MerchantPickerSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Sin tipo, muestra tabs Comercios/Orígenes; por defecto Comercios. */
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

const MERCHANT_KIND_TABS = [
  { value: "MERCHANT", label: "Comercios" },
  { value: "ORIGIN", label: "Orígenes" },
] as const satisfies readonly {
  value: FinanceMerchantKind
  label: string
}[]

const DEFAULT_MERCHANT_KIND: FinanceMerchantKind = "MERCHANT"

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
      className={cn("gap-3 border-border bg-card px-3 py-3", PRESSABLE_CLASS)}
    >
      <ItemMedia variant="icon" className="text-muted-foreground">
        <StoreIcon aria-hidden />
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

function useMerchantPickerList({
  open,
  kind,
  search,
}: {
  open: boolean
  kind: FinanceMerchantKind
  search: string
}) {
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
      // eslint-disable-next-line react-hooks/set-state-in-effect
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
  return {
    listQuery,
    categories,
    items,
    isLoading: listQuery.isPending && !listQuery.data,
    debouncedSearch,
  }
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
  const [creating, setCreating] = useState(false)
  const [activeKind, setActiveKind] = useState<FinanceMerchantKind | null>(null)
  const effectiveKind = kind ?? activeKind ?? DEFAULT_MERCHANT_KIND
  const showKindTabs = kind === undefined
  const { listQuery, categories, items, isLoading, debouncedSearch } =
    useMerchantPickerList({ open, kind: effectiveKind, search })
  const copy = copyFor(kind)

  useEffect(() => {
    if (!open) {
      // El picker se reinicia al abrirse de nuevo, igual que el de categorías.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearch("")
      setCreating(false)
      setActiveKind(null)
    }
  }, [open])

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
          {showKindTabs ? (
            <PickerKindTabs
              value={effectiveKind}
              options={MERCHANT_KIND_TABS}
              ariaLabel="Tipo de comercio u origen"
              onChange={setActiveKind}
            />
          ) : null}
          <PickerSearchField
            value={search}
            onValueChange={setSearch}
            placeholder="Buscar"
            ariaLabel={copy.searchLabel}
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
            kind={effectiveKind}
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
        <MerchantPickerCreateFooter
          kind={effectiveKind}
          onCreate={() => setCreating(true)}
        />
      </DrawerContent>
      <MerchantPickerCreateSheet
        kind={effectiveKind}
        open={open && creating}
        onClose={() => setCreating(false)}
        onCreated={handleCreated}
      />
    </Drawer>
  )
}
