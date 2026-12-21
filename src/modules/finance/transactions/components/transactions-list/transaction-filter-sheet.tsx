"use client"

import { CheckIcon, EraserIcon, XIcon } from "lucide-react"
import { useState } from "react"

import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  EMPTY_TRANSACTION_FILTER_DRAFT,
  transactionFilterDraftFromFilters,
  transactionFiltersFromDraft,
  type TransactionFilterDraft,
} from "@/src/modules/finance/shared/lib/ledger/transactions/transaction-filters"
import type { TimelineTransactionFilters } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import { useMerchants } from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SheetHeaderMenu } from "@/src/shared/components/sheets/sheet-header-menu"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"

import { TransactionFilterAmountFields } from "./transaction-filters/amount-fields"
import {
  categoryFilterOptions,
  instrumentFilterOptions,
  merchantFilterOptions,
} from "./transaction-filters/filter-options"
import { TransactionFilterMovementFields } from "./transaction-filters/movement-fields"

type TransactionFilterSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  enabled: boolean
  filters: TimelineTransactionFilters
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
  categories: readonly FinanceCategory[]
  onApply: (filters: TimelineTransactionFilters) => void
}

export function TransactionFilterSheet(props: TransactionFilterSheetProps) {
  return (
    <TransactionFilterSheetForm
      key={props.open ? "open" : "closed"}
      {...props}
    />
  )
}

function TransactionFilterSheetForm({
  open,
  onOpenChange,
  enabled,
  filters,
  accounts,
  cards,
  categories,
  onApply,
}: TransactionFilterSheetProps) {
  const [draft, setDraft] = useState(() =>
    transactionFilterDraftFromFilters(filters)
  )
  const [error, setError] = useState<string | null>(null)
  const [merchantSearch, setMerchantSearch] = useState("")
  const merchantsQuery = useMerchants(open && enabled, {
    search: merchantSearch.trim() || undefined,
  })
  const merchants = infiniteListItems(merchantsQuery.data)

  function patchDraft(patch: Partial<TransactionFilterDraft>) {
    setDraft((current) => ({ ...current, ...patch }))
    setError(null)
  }

  function clearDraft() {
    setDraft({ ...EMPTY_TRANSACTION_FILTER_DRAFT })
    setError(null)
  }

  function applyFilters() {
    const parsed = transactionFiltersFromDraft(draft)
    if (!parsed.ok) {
      setError(parsed.error)
      return
    }
    setError(null)
    onApply(parsed.filters)
    onOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Filtrar movimientos"
          description="Acota la lista y sus totales. El rango de fechas lo da el calendario."
          onClose={() => onOpenChange(false)}
          actions={
            <SheetHeaderMenu
              label="Opciones de los filtros"
              actions={[
                {
                  id: "clear",
                  label: "Limpiar filtros",
                  icon: EraserIcon,
                  onSelect: clearDraft,
                },
              ]}
            />
          }
        />
        <SheetBody>
          <div className="flex flex-col gap-4">
            <TransactionFilterMovementFields
              draft={draft}
              categoryOptions={categoryFilterOptions(categories)}
              merchantOptions={merchantFilterOptions(
                merchants,
                draft.merchantId
              )}
              merchantSearch={merchantSearch}
              onMerchantSearchChange={setMerchantSearch}
              onPatch={patchDraft}
            />
            <TransactionFilterAmountFields
              draft={draft}
              instrumentOptions={instrumentFilterOptions(accounts, cards)}
              error={error}
              onPatch={patchDraft}
            />
          </div>
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            <XIcon aria-hidden="true" />
            Cancelar
          </Button>
          <Button type="button" className="flex-1" onClick={applyFilters}>
            <CheckIcon aria-hidden="true" />
            Aplicar filtros
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
