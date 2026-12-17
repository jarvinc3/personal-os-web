"use client"

import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { ReceivableDetailHero } from "@/src/modules/finance/receivables/components/receivable-detail-hero"
import { ReceivableDetailOverlays } from "@/src/modules/finance/receivables/components/receivable-detail-overlays"
import { ReceivableDetailSections } from "@/src/modules/finance/receivables/components/receivable-detail-sections"
import { buildReceivableDetailScreenActions } from "@/src/modules/finance/receivables/lib/receivable-detail-options"
import { useReceivableActions } from "@/src/modules/finance/receivables/hooks/use-receivable-actions"
import { useReceivableDetail } from "@/src/modules/finance/receivables/hooks/use-receivable-detail"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/format/accent-gradient"
import { HandshakeIcon, MoreVerticalIcon } from "lucide-react"

type FinanceReceivableDetailProps = {
  receivableId: string
}

export function ReceivableDetailScreen({
  receivableId,
}: FinanceReceivableDetailProps) {
  return (
    <FinanceGate>
      <ReceivableDetailScreenBody receivableId={receivableId} />
    </FinanceGate>
  )
}

function ReceivableDetailScreenBody({
  receivableId,
}: FinanceReceivableDetailProps) {
  const detail = useReceivableDetail(receivableId)
  const formSheet = useSheetParam(FINANCE_SHEET_KEYS.receivable)
  const paymentSheet = useSheetParam(FINANCE_SHEET_KEYS.receivablePayment)
  const optionsSheet = useSheetParam(FINANCE_SHEET_KEYS.receivableOptions)
  const actions = useReceivableActions({
    receivable: detail.receivable,
    closeOptions: () => optionsSheet.setOpen(false),
  })
  const handleBack = useBackTo(detail.backHref)

  usePageHeader(
    {
      variant: "secondary",
      title: detail.title,
      onBack: handleBack,
      actions: (
        <Button
          variant="outline"
          size="icon"
          className="size-9 rounded-full"
          aria-label="Opciones del cobro"
          onClick={() => optionsSheet.setOpen(true)}
        >
          <MoreVerticalIcon className="size-4.5" />
        </Button>
      ),
      accentColor: ACCENT_FALLBACK_COLOR,
    },
    [handleBack, detail.title, optionsSheet.setOpen]
  )

  if (detail.isPending && !detail.receivable) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  const receivable = detail.receivable

  if (!receivable) {
    return (
      <MissingRecord
        icon={HandshakeIcon}
        title="No encontramos este cobro"
        description="Puede que se haya borrado o archivado."
        backHref={APP_ROUTES.app.financePlanning}
        backLabel="Volver a Planificación"
      />
    )
  }

  return (
    <>
      {detail.loadErrorMessage ? (
        <div className="mb-3">
          <ErrorState
            message={detail.loadErrorMessage}
            onRetry={detail.retry}
            isRetrying={detail.isRetrying}
          />
        </div>
      ) : null}

      <ReceivableDetailHero
        receivable={receivable}
        money={detail.money}
        locale={detail.display.locale}
        progress={detail.progress}
        outstanding={detail.outstanding}
      />

      <ReceivableDetailSections
        money={detail.money}
        locale={detail.display.locale}
        payments={detail.payments}
        canRegisterPayment={detail.canRegisterPayment}
        onRegisterPayment={() => paymentSheet.setOpen(true)}
      />

      <ReceivableDetailOverlays
        receivable={receivable}
        money={detail.money}
        outstanding={detail.outstanding}
        baseCurrency={detail.display.currency}
        formPending={detail.isRetrying}
        formSheet={formSheet}
        paymentSheet={paymentSheet}
        optionsSheet={optionsSheet}
        dialogs={actions.dialogs}
        cancelPending={actions.cancelPending}
        writeOffPending={actions.writeOffPending}
        deletePending={actions.deletePending}
        actions={buildReceivableDetailScreenActions({
          openForm: () => formSheet.setOpen(true),
          onCancel: actions.onCancel,
          onWriteOff: actions.onWriteOff,
          requestDelete: actions.requestDelete,
        })}
      />
    </>
  )
}
