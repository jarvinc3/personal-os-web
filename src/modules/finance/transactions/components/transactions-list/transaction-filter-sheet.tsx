"use client"

import { CheckIcon, EraserIcon, XIcon } from "lucide-react"
import { useState } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceCategory,
  FinanceCategoryType,
  FinanceMerchant,
  FinanceMerchantKind,
} from "@/src/modules/finance/shared/types/entities.types"
import { categoryTypeForTransaction } from "@/src/modules/finance/shared/lib/catalog/category-tree"
import {
  EMPTY_TRANSACTION_FILTER_DRAFT,
  TRANSACTION_FILTER_ALL,
  transactionFilterDraftFromFilters,
  transactionFiltersFromDraft,
  type TransactionFilterDraft,
} from "@/src/modules/finance/shared/lib/ledger/transactions/transaction-filters"
import type { TimelineTransactionFilters } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { useMerchant } from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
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
import { usePicker } from "@/src/shared/hooks/use-picker"

import { TransactionFilterAmountFields } from "./transaction-filters/amount-fields"
import {
  TransactionFilterEntityPickers,
  type TransactionFilterPicker,
} from "./transaction-filters/entity-pickers"
import { TransactionFilterMovementFields } from "./transaction-filters/movement-fields"

type TransactionFilterSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  enabled: boolean
  filters: TimelineTransactionFilters
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
  categories: readonly FinanceCategory[]
  display: FinanceMoneyDisplay
  onApply: (filters: TimelineTransactionFilters) => void
}

/** Con gasto o ingreso se acota al tipo coherente; el resto lista todo. */
const MERCHANT_KIND_BY_TYPE: Partial<
  Record<TransactionFilterDraft["type"], FinanceMerchantKind>
> = {
  DEBIT: "MERCHANT",
  CREDIT: "ORIGIN",
}

function filterCategoryType(
  type: TransactionFilterDraft["type"]
): FinanceCategoryType | undefined {
  if (type === TRANSACTION_FILTER_ALL) {
    return undefined
  }
  return categoryTypeForTransaction(type) ?? undefined
}

function resolveSelectedCategory(
  categories: readonly FinanceCategory[],
  categoryId: string
): FinanceCategory | null {
  if (categoryId === TRANSACTION_FILTER_ALL) {
    return null
  }
  return categories.find((category) => category.id === categoryId) ?? null
}

function resolveSelectedMerchant({
  selectedMerchantId,
  pickedMerchant,
  queriedMerchant,
}: {
  selectedMerchantId: string | null
  pickedMerchant: FinanceMerchant | null
  queriedMerchant: FinanceMerchant | null
}): FinanceMerchant | null {
  if (selectedMerchantId === null) {
    return null
  }
  if (pickedMerchant?.id === selectedMerchantId) {
    return pickedMerchant
  }
  return queriedMerchant
}

function TransactionFilterHeaderMenu({ onClear }: { onClear: () => void }) {
  return (
    <SheetHeaderMenu
      label="Opciones de los filtros"
      actions={[
        {
          id: "clear",
          label: "Limpiar filtros",
          icon: EraserIcon,
          onSelect: onClear,
        },
      ]}
    />
  )
}

function TransactionFilterFooter({
  onCancel,
  onApply,
}: {
  onCancel: () => void
  onApply: () => void
}) {
  return (
    <DrawerFooter className={SHEET_FOOTER_CLASS}>
      <Button
        type="button"
        variant="outline"
        className="flex-1"
        onClick={onCancel}
      >
        <XIcon aria-hidden="true" />
        Cancelar
      </Button>
      <Button type="button" className="flex-1" onClick={onApply}>
        <CheckIcon aria-hidden="true" />
        Aplicar filtros
      </Button>
    </DrawerFooter>
  )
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
  display,
  onApply,
}: TransactionFilterSheetProps) {
  const [draft, setDraft] = useState(() =>
    transactionFilterDraftFromFilters(filters)
  )
  const [error, setError] = useState<string | null>(null)
  const [pickedMerchant, setPickedMerchant] = useState<FinanceMerchant | null>(
    null
  )
  const { picker, openPicker, closeHandlerFor } = usePicker<
    TransactionFilterPicker | "none"
  >("none")
  const institutionsQuery = useInstitutions(open && enabled)
  const selectedCategory = resolveSelectedCategory(categories, draft.categoryId)
  const selectedMerchantId =
    draft.merchantId === TRANSACTION_FILTER_ALL ? null : draft.merchantId
  const merchantLookupId =
    pickedMerchant?.id === selectedMerchantId ? null : selectedMerchantId
  const selectedMerchantQuery = useMerchant(open && enabled, merchantLookupId)
  const selectedMerchant = resolveSelectedMerchant({
    selectedMerchantId,
    pickedMerchant,
    queriedMerchant: selectedMerchantQuery.data ?? null,
  })
  const categoryType = filterCategoryType(draft.type)
  const merchantKind = MERCHANT_KIND_BY_TYPE[draft.type]

  function patchDraft(patch: Partial<TransactionFilterDraft>) {
    setDraft((current) => ({ ...current, ...patch }))
    setError(null)
  }

  function clearDraft() {
    setDraft({ ...EMPTY_TRANSACTION_FILTER_DRAFT })
    setPickedMerchant(null)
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
          actions={<TransactionFilterHeaderMenu onClear={clearDraft} />}
        />
        <SheetBody>
          <div className="flex flex-col gap-4">
            <TransactionFilterMovementFields
              draft={draft}
              category={selectedCategory}
              merchant={selectedMerchant}
              display={display}
              onOpenCategory={() => openPicker("category")}
              onOpenMerchant={() => openPicker("merchant")}
              onPatch={patchDraft}
            />
            <TransactionFilterAmountFields
              draft={draft}
              accounts={accounts}
              cards={cards}
              display={display}
              error={error}
              onOpenDestination={() => openPicker("destination")}
              onPatch={patchDraft}
            />
          </div>
        </SheetBody>
        <TransactionFilterFooter
          onCancel={() => onOpenChange(false)}
          onApply={applyFilters}
        />
      </DrawerContent>
      <TransactionFilterEntityPickers
        picker={picker}
        closeHandlerFor={closeHandlerFor}
        draft={draft}
        categoryType={categoryType}
        merchantKind={merchantKind}
        categories={categories}
        accounts={accounts}
        cards={cards}
        institutions={institutionsQuery.data ?? []}
        display={display}
        onPatch={patchDraft}
        onSelectMerchant={(merchant) => {
          setPickedMerchant(merchant)
          patchDraft({ merchantId: merchant.id })
        }}
        onSelectNoneMerchant={() => {
          setPickedMerchant(null)
          patchDraft({ merchantId: TRANSACTION_FILTER_ALL })
        }}
      />
    </Drawer>
  )
}
