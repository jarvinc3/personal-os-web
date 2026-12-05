"use client"

import { LoanDetailHero } from "@/src/modules/finance/loans/components/loan-detail-hero"
import { LoanDetailOverlays } from "@/src/modules/finance/loans/components/loan-detail-overlays"
import { LoanDetailSections } from "@/src/modules/finance/loans/components/loan-detail-sections"
import { useLoanDetail } from "@/src/modules/finance/loans/hooks/use-loan-detail"
import { useLoanDetailSheets } from "@/src/modules/finance/loans/hooks/use-loan-detail-sheets"
import { useLoanRemoval } from "@/src/modules/finance/loans/hooks/use-loan-removal"
import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { HandCoinsIcon, MoreVerticalIcon } from "lucide-react"
import { useRouter } from "next/navigation"

type LoanDetailScreenProps = {
  loanId: string
}

export function LoanDetailScreen({ loanId }: LoanDetailScreenProps) {
  return (
    <FinanceGate>
      <LoanDetailScreenBody loanId={loanId} />
    </FinanceGate>
  )
}

function LoanDetailScreenBody({ loanId }: LoanDetailScreenProps) {
  const router = useRouter()
  const detail = useLoanDetail(loanId)
  const sheets = useLoanDetailSheets({
    loanId,
    installments: detail.installments.items,
    installmentsPending: detail.installments.isPending,
  })
  const removal = useLoanRemoval({
    loan: detail.loan,
    title: detail.title,
    closeOptions: () => sheets.options.setOpen(false),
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
          aria-label="Opciones del préstamo"
          onClick={() => sheets.options.setOpen(true)}
        >
          <MoreVerticalIcon className="size-4.5" />
        </Button>
      ),
      accentColor: detail.accent,
    },
    [
      detail.loan?.id,
      detail.title,
      detail.accent,
      sheets.options.setOpen,
      handleBack,
    ]
  )

  if (detail.isPending && !detail.loan) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  const loan = detail.loan

  if (!loan) {
    return (
      <MissingRecord
        icon={HandCoinsIcon}
        title="No encontramos este préstamo"
        description="Puede que se haya archivado o borrado."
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

      <LoanDetailHero
        loan={loan}
        institution={detail.institution}
        title={detail.title}
        accent={detail.accent}
        money={detail.money}
        locale={detail.display.locale}
        paidOff={detail.paidOff}
        progress={detail.progress}
        rateLabel={detail.rateLabel}
        installmentCountLabel={detail.installmentCountLabel}
      />

      <LoanDetailSections
        loan={loan}
        institution={detail.institution}
        paymentAccount={detail.paymentAccount}
        disbursementAccount={detail.disbursementAccount}
        money={detail.money}
        locale={detail.display.locale}
        installments={detail.installments}
        nextInstallment={detail.nextInstallment}
        onPay={() => sheets.payment.setOpen(true)}
        onOpenInstallment={(id) => sheets.installment.setOpen(true, id)}
        onOpenAmortization={() => sheets.amortization.setOpen(true)}
      />

      <LoanDetailOverlays
        loan={loan}
        money={detail.money}
        installments={detail.installments.items}
        nextInstallment={detail.nextInstallment}
        sheetParams={sheets}
        busy={removal.busy}
        dialogs={removal.dialogs}
        actions={{
          onPrepay: () => sheets.prepayment.setOpen(true),
          onEdit: () => router.push(APP_ROUTES.app.financeLoanEdit(loan.id)),
          onArchive: removal.requestArchive,
          onDelete: removal.requestDelete,
        }}
      />
    </>
  )
}
