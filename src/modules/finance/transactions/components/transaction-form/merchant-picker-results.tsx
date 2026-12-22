"use client"

import { HandCoinsIcon, StoreIcon } from "lucide-react"

import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCategory,
  FinanceMerchant,
  FinanceMerchantKind,
} from "@/src/modules/finance/shared/types/entities.types"
import { MerchantCard } from "@/src/modules/finance/merchants"

type MerchantPickerResultsProps = {
  kind?: FinanceMerchantKind
  items: readonly FinanceMerchant[]
  categories: readonly FinanceCategory[]
  display: FinanceMoneyDisplay
  selectedId: string | null
  isLoading: boolean
  isError: boolean
  errorMessage: string | null
  isRetrying: boolean
  search: string
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onRetry: () => void
  onLoadMore: () => void
  onSelect: (merchant: FinanceMerchant) => void
}

type MerchantPickerEmptyCopy = {
  title: string
  description: string
}

const EMPTY_COPY_BY_KIND: Record<FinanceMerchantKind, MerchantPickerEmptyCopy> =
  {
    MERCHANT: {
      title: "Sin comercios",
      description: "Escribe el nombre en el campo para crear uno nuevo.",
    },
    ORIGIN: {
      title: "Sin orígenes",
      description: "Escribe el origen en el campo para crear uno nuevo.",
    },
  }

const EMPTY_COPY_ALL: MerchantPickerEmptyCopy = {
  title: "Sin comercios u orígenes",
  description: "Todavía no hay comercios ni orígenes guardados.",
}

function emptyCopyFor(kind?: FinanceMerchantKind): MerchantPickerEmptyCopy {
  if (!kind) {
    return EMPTY_COPY_ALL
  }
  return EMPTY_COPY_BY_KIND[kind]
}

export function MerchantPickerResults({
  kind,
  items,
  categories,
  display,
  selectedId,
  isLoading,
  isError,
  errorMessage,
  isRetrying,
  search,
  hasNextPage,
  isFetchingNextPage,
  onRetry,
  onLoadMore,
  onSelect,
}: MerchantPickerResultsProps) {
  const EmptyIcon = kind === "ORIGIN" ? HandCoinsIcon : StoreIcon
  const empty = emptyCopyFor(kind)
  return (
    <>
      {isError ? (
        <ErrorState
          message={errorMessage ?? ""}
          onRetry={onRetry}
          isRetrying={isRetrying}
        />
      ) : null}

      {isLoading ? (
        <div className="flex flex-col gap-2" aria-hidden>
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      ) : null}

      {!isLoading && !isError && items.length === 0 ? (
        <Empty className="py-8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <EmptyIcon />
            </EmptyMedia>
            <EmptyTitle>{empty.title}</EmptyTitle>
            <EmptyDescription>
              {search.trim()
                ? "Nada coincide con la búsqueda."
                : empty.description}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : null}

      {items.length > 0 ? (
        <div className="flex flex-col gap-2">
          {items.map((merchant) => (
            <MerchantCard
              key={merchant.id}
              merchant={merchant}
              category={
                categories.find(
                  (category) => category.id === merchant.categoryId
                ) ?? null
              }
              display={display}
              variant="compact"
              selected={selectedId === merchant.id}
              onPress={() => onSelect(merchant)}
            />
          ))}
        </div>
      ) : null}

      <InfiniteListSentinel
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onLoadMore={onLoadMore}
      />
    </>
  )
}
