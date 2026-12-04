"use client"

import { MerchantCard } from "@/src/modules/finance/merchants/components/merchant-card"
import { MerchantDetailMovements } from "@/src/modules/finance/merchants/components/merchant-detail-movements"
import {
  duplicateNamesLabel,
  duplicateReasonLabel,
  hasSuggestedCategory,
} from "@/src/modules/finance/merchants/lib/merchant-duplicates"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type {
  FinanceCategory,
  FinanceMerchant,
  FinanceMerchantDuplicate,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Button } from "@/src/shared/components/ui/button"
import { CopyIcon, GitMergeIcon, XIcon } from "lucide-react"

type MerchantMovementsState = {
  isPending: boolean
  isError: boolean
  error: unknown
  isFetching: boolean
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onRetry: () => void
  onLoadMore: () => void
}

type MerchantDetailSectionsProps = {
  merchant: FinanceMerchant
  category: FinanceCategory | null
  display: FinanceMoneyDisplay
  duplicates: readonly FinanceMerchantDuplicate[]
  categories: readonly FinanceCategory[]
  movements: readonly FinanceTransaction[]
  movementsQuery: MerchantMovementsState
  dismissPending: boolean
  onMerge: (candidate: FinanceMerchantDuplicate) => void
  onDismiss: (candidate: FinanceMerchantDuplicate) => void
  onOpenMerge: () => void
}

/** Card, duplicates and movements of the merchant detail. */
export function MerchantDetailSections({
  merchant,
  category,
  display,
  duplicates,
  categories,
  movements,
  movementsQuery,
  dismissPending,
  onMerge,
  onDismiss,
  onOpenMerge,
}: MerchantDetailSectionsProps) {
  return (
    <div className="flex flex-col gap-4">
      <MerchantCard
        merchant={merchant}
        category={category}
        display={display}
        size="header"
        suggested={hasSuggestedCategory(merchant)}
        duplicate={duplicates.length > 0}
      />

      {duplicates.length > 0 ? (
        <Alert>
          <CopyIcon />
          <AlertTitle>
            {`Posible duplicado de ${duplicateNamesLabel(duplicates)}`}
          </AlertTitle>
          <AlertDescription>
            Revisa si es el mismo comercio antes de unir: al unir, sus
            movimientos pasan al otro y este desaparece.
          </AlertDescription>
          <div className="col-start-2 flex flex-col gap-2">
            {duplicates.map((candidate) => (
              <div
                key={candidate.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">
                    {candidate.name}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {duplicateReasonLabel(candidate.reason)}
                  </span>
                </span>
                <span className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onMerge(candidate)}
                  >
                    <GitMergeIcon className="size-4 shrink-0" />
                    Unir
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={dismissPending}
                    onClick={() => onDismiss(candidate)}
                  >
                    <XIcon className="size-4 shrink-0" />
                    No es duplicado
                  </Button>
                </span>
              </div>
            ))}
          </div>
        </Alert>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={onOpenMerge}
        >
          <GitMergeIcon className="size-4 shrink-0" />
          Unir con otro comercio
        </Button>
      </div>

      <MerchantDetailMovements
        movements={movements}
        categories={categories}
        display={display}
        movementsQuery={movementsQuery}
      />
    </div>
  )
}
