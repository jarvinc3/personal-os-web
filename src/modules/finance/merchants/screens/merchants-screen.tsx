"use client"

import { MerchantCard } from "@/src/modules/finance/merchants/components/merchant-card"
import { MerchantListOverlays } from "@/src/modules/finance/merchants/components/merchant-list-overlays"
import { MerchantSearchField } from "@/src/modules/finance/merchants/components/merchant-search-field"
import { useMerchantListActions } from "@/src/modules/finance/merchants/hooks/use-merchant-list-actions"
import { recordOptionsToRowActions } from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useSheetListEntity } from "@/src/modules/finance/shared/hooks/forms/use-sheet-entity"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useMerchants } from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import { hasSuggestedCategory } from "@/src/modules/finance/merchants/lib/merchant-duplicates"
import { merchantMonthParams } from "@/src/modules/finance/merchants/lib/merchant-query"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { StoreIcon } from "lucide-react"
import { useMemo, useState } from "react"

export function MerchantsScreen() {
  return (
    <FinanceGate>
      <MerchantsScreenBody />
    </FinanceGate>
  )
}

function MerchantsScreenBody() {
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const [search, setSearch] = useState("")

  const handleBack = useBackTo(APP_ROUTES.app.financeProducts)

  usePageHeader(
    {
      variant: "secondary",
      title: "Comercios",
      onBack: handleBack,
    },
    [handleBack]
  )
  const month = useMemo(() => merchantMonthParams(), [])
  const listQuery = useMerchants(isEnabled, {
    search: search.trim() || undefined,
    dateFrom: month.dateFrom,
    dateTo: month.dateTo,
  })
  const items = infiniteListItems(listQuery.data)
  const categoriesQuery = useCategories(isEnabled)
  const categories = categoriesQuery.data ?? []
  const editSheet = useSheetParam(FINANCE_SHEET_KEYS.merchantEdit)
  const editingMerchant = useSheetListEntity(
    editSheet.open,
    editSheet.sheetId,
    items,
    listQuery.isPending,
    editSheet.setOpen
  )
  const actions = useMerchantListActions({
    onEdit: (merchant) => editSheet.setOpen(true, merchant.id),
  })
  const display = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  return (
    <div className="flex flex-col gap-4">
      <MerchantSearchField value={search} onChange={setSearch} />

      {listQuery.isError ? (
        <ErrorState
          message={financeErrorMessage(listQuery.error)}
          onRetry={() => void listQuery.refetch()}
          isRetrying={listQuery.isFetching}
        />
      ) : null}

      <AsyncRegion
        pending={listQuery.isPending && !listQuery.data}
        pendingFallback={
          <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        }
        empty={items.length === 0}
        emptyFallback={
          <Empty className="py-8">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <StoreIcon />
              </EmptyMedia>
              <EmptyTitle>Sin comercios</EmptyTitle>
              <EmptyDescription>
                {search.trim()
                  ? "Ningún comercio coincide con la búsqueda."
                  : "Los comercios aparecen cuando registras o importas movimientos."}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      >
        <SummarySection title="Comercios" icon={StoreIcon}>
          {items.map((merchant) => (
            <RowActionSurface
              key={merchant.id}
              actions={recordOptionsToRowActions(actions.optionsFor(merchant))}
            >
              <MerchantCard
                merchant={merchant}
                category={
                  categories.find(
                    (category) => category.id === merchant.categoryId
                  ) ?? null
                }
                display={display}
                suggested={hasSuggestedCategory(merchant)}
                duplicate={(merchant.possibleDuplicates ?? 0) > 0}
                href={APP_ROUTES.app.financeMerchant(merchant.id)}
              />
            </RowActionSurface>
          ))}
        </SummarySection>
      </AsyncRegion>

      <InfiniteListSentinel
        hasNextPage={listQuery.hasNextPage}
        isFetchingNextPage={listQuery.isFetchingNextPage}
        onLoadMore={() => void listQuery.fetchNextPage()}
      />

      <MerchantListOverlays
        edit={{
          open: editSheet.open,
          onOpenChange: editSheet.setOpen,
          merchant: editingMerchant,
        }}
        actions={actions}
      />
    </div>
  )
}
