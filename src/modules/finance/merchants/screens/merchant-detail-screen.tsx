"use client"

import { MerchantDetailSections } from "@/src/modules/finance/merchants/components/merchant-detail-sections"
import { MerchantEditSheet } from "@/src/modules/finance/merchants/components/merchant-edit-sheet"
import { MerchantMergeSheet } from "@/src/modules/finance/merchants/components/merchant-merge-sheet"
import { useMerchantDetail } from "@/src/modules/finance/merchants/hooks/use-merchant-detail"
import { useMerchantMerge } from "@/src/modules/finance/merchants/hooks/use-merchant-merge"
import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { PencilIcon, StoreIcon } from "lucide-react"

export function MerchantDetailScreen({ merchantId }: { merchantId: string }) {
  return (
    <FinanceGate>
      <MerchantDetailBody merchantId={merchantId} />
    </FinanceGate>
  )
}

function MerchantDetailBody({ merchantId }: { merchantId: string }) {
  const detail = useMerchantDetail(merchantId)
  const merge = useMerchantMerge({ merchantId, month: detail.month })
  const { open: editOpen, setOpen: setEditOpen } = useSheetParam(
    FINANCE_SHEET_KEYS.merchantEdit
  )
  const handleBack = useBackTo(APP_ROUTES.app.financeMerchants)

  usePageHeader(
    {
      variant: "secondary",
      title: detail.merchant?.name ?? "Comercio",
      onBack: handleBack,
      actions: detail.merchant ? (
        <Button
          type="button"
          variant="outline"
          onClick={() => setEditOpen(true)}
        >
          <PencilIcon className="size-4 shrink-0" />
          Editar
        </Button>
      ) : undefined,
    },
    [detail.merchant?.name, handleBack, setEditOpen]
  )

  if (detail.isPending && !detail.merchant) {
    return (
      <div className="flex min-h-screen w-full flex-1 items-center justify-center">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (detail.isError) {
    return (
      <ErrorState
        message={financeErrorMessage(detail.loadErrorMessage)}
        onRetry={detail.retry}
        isRetrying={detail.isRetrying}
      />
    )
  }

  const merchant = detail.merchant

  if (!merchant) {
    return (
      <MissingRecord
        icon={StoreIcon}
        title="Comercio no encontrado"
        description="Puede que se haya unido con otro comercio."
        backHref={APP_ROUTES.app.financeMerchants}
        backLabel="Volver a comercios"
      />
    )
  }

  return (
    <>
      <MerchantDetailSections
        merchant={merchant}
        category={
          detail.categories.find(
            (category) => category.id === merchant.categoryId
          ) ?? null
        }
        display={detail.display}
        duplicates={detail.duplicates}
        categories={detail.categories}
        movements={detail.movements}
        movementsQuery={detail.movementsQuery}
        dismissPending={merge.dismissPending}
        onMerge={(candidate) => merge.openSheetWithTarget(candidate)}
        onDismiss={merge.onDismiss}
        onOpenMerge={merge.openSheet}
      />
      <MerchantEditSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        merchant={merchant}
      />
      <MerchantMergeSheet
        merchant={merchant}
        duplicates={detail.duplicates}
        categories={detail.categories}
        display={detail.display}
        merge={merge}
      />
    </>
  )
}
