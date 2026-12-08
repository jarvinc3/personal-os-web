"use client"

import { EraserIcon, ListFilterIcon } from "lucide-react"

import { CategoryPickerSheet } from "@/src/modules/finance/shared/components/pickers/category-picker-sheet"
import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { SubscriptionFilterRows } from "@/src/modules/finance/subscriptions/components/list/subscription-filter-rows"
import { SubscriptionFiltersFields } from "@/src/modules/finance/subscriptions/components/list/subscription-filters-fields"
import { SubscriptionSortSheet } from "@/src/modules/finance/subscriptions/components/list/subscription-sort-sheet"
import { useSubscriptionFiltersSheet } from "@/src/modules/finance/subscriptions/components/list/use-subscription-filters-sheet"
import type { SubscriptionFilters } from "@/src/modules/finance/subscriptions/lib/subscription-filters"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"

type SubscriptionFiltersSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  isEnabled: boolean
  filters: SubscriptionFilters
  onChange: (next: SubscriptionFilters) => void
  display: FinanceMoneyDisplay
}

/**
 * Bottom sheet with the list filters: real pickers for the payment method and
 * the categories, segmented controls for status and frequency, and the order.
 * Applies each change as it happens, so the footer count is the list behind.
 */
export function SubscriptionFiltersSheet({
  open,
  onOpenChange,
  isEnabled,
  filters,
  onChange,
  display,
}: SubscriptionFiltersSheetProps) {
  const sheet = useSubscriptionFiltersSheet({
    open,
    isEnabled,
    filters,
    onChange,
  })

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader title="Filtros" />
        <SheetBody>
          <SubscriptionFiltersFields filters={filters} onChange={onChange} />

          <SubscriptionFilterRows rows={sheet.rows} />

          {sheet.previewQuery.error ? (
            <ErrorState
              message={financeErrorMessage(sheet.previewQuery.error)}
              onRetry={() => void sheet.previewQuery.refetch()}
              isRetrying={sheet.previewQuery.isFetching}
            />
          ) : null}
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <Button
            variant="outline"
            className="flex-1"
            onClick={sheet.clearFilters}
          >
            <EraserIcon className="size-4 shrink-0" />
            Limpiar
          </Button>
          <Button className="flex-1" onClick={() => onOpenChange(false)}>
            <ListFilterIcon className="size-4 shrink-0" />
            Ver {sheet.resultCount}
            {sheet.previewQuery.hasNextPage ? "+" : ""} resultado
            {sheet.resultCount === 1 ? "" : "s"}
          </Button>
        </DrawerFooter>
      </DrawerContent>
      <DestinationPickerSheet
        open={sheet.picker === "destination"}
        onOpenChange={sheet.closeHandlerFor("destination")}
        institutions={sheet.institutions}
        accounts={sheet.accounts}
        cards={sheet.cards}
        display={display}
        onSelect={(next) => onChange({ ...filters, method: next })}
      />

      <CategoryPickerSheet
        open={sheet.picker === "category"}
        onOpenChange={sheet.closeHandlerFor("category")}
        categories={sheet.categories}
        categoryType="EXPENSE"
        multiple
        value={filters.categoryIds}
        onChange={(categoryIds) => onChange({ ...filters, categoryIds })}
      />

      <SubscriptionSortSheet
        open={sheet.picker === "sort"}
        onOpenChange={sheet.closeHandlerFor("sort")}
        value={filters.sort}
        onChange={(sort) => onChange({ ...filters, sort })}
      />
    </Drawer>
  )
}
