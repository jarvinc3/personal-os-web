"use client"

import { InstitutionDetailContent } from "@/src/modules/finance/institutions/components/institution-detail-content"
import { InstitutionDetailOverlays } from "@/src/modules/finance/institutions/components/institution-detail-overlays"
import { useInstitutionDetail } from "@/src/modules/finance/institutions/hooks/use-institution-detail"
import { useInstitutionDetailSheets } from "@/src/modules/finance/institutions/hooks/use-institution-detail-sheets"
import { useInstitutionRemoval } from "@/src/modules/finance/institutions/hooks/use-institution-removal"
import {
  institutionCardFormHref,
  institutionLoanFormHref,
} from "@/src/modules/finance/institutions/lib/institution-form-links"
import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { Building2Icon, MoreVerticalIcon } from "lucide-react"
import { useRouter } from "next/navigation"

type InstitutionDetailScreenProps = {
  institutionId: string
}

export function InstitutionDetailScreen({
  institutionId,
}: InstitutionDetailScreenProps) {
  return (
    <FinanceGate>
      <InstitutionDetailScreenBody institutionId={institutionId} />
    </FinanceGate>
  )
}

function InstitutionDetailScreenBody({
  institutionId,
}: InstitutionDetailScreenProps) {
  const router = useRouter()
  const detail = useInstitutionDetail(institutionId)
  const sheets = useInstitutionDetailSheets(detail.isEnabled)
  const removal = useInstitutionRemoval({
    institution: detail.institution,
    closeOptions: () => sheets.options.setOpen(false),
  })
  const handleBack = useBackTo(detail.backHref)

  usePageHeader(
    {
      variant: "secondary",
      title: "Detalles de la institución",
      onBack: handleBack,
      actions: (
        <Button
          variant="outline"
          size="icon"
          className="size-9 rounded-full"
          aria-label="Opciones de la institución"
          onClick={() => sheets.options.setOpen(true)}
        >
          <MoreVerticalIcon className="size-4.5" />
        </Button>
      ),
      accentColor: detail.accent,
    },
    [handleBack, detail.institution?.id, detail.accent, sheets.options.setOpen]
  )
  if (detail.isLoading && !detail.institution) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  const institution = detail.institution

  if (!institution) {
    return (
      <MissingRecord
        icon={Building2Icon}
        title="No encontramos esta institución"
        description="Puede que se haya archivado o borrado."
        backHref={APP_ROUTES.app.financeProducts}
        backLabel="Volver a Productos"
      />
    )
  }

  const openAccountSheet = () => sheets.account.setOpen(true, null)
  const openCardForm = () => router.push(institutionCardFormHref(institutionId))
  const openLoanForm = () => router.push(institutionLoanFormHref(institutionId))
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
      <InstitutionDetailContent
        institution={institution}
        accent={detail.accent}
        isCash={detail.isCash}
        counts={detail.heroCounts}
        balanceText={detail.balanceText}
        balance={detail.balance}
        balanceLines={detail.balanceLines}
        incompleteCardName={detail.incompleteCard?.name ?? null}
        onCompleteLimit={() => {
          if (detail.incompleteCard) {
            sheets.cardBalance.setOpen(true, detail.incompleteCard.id)
          }
        }}
        cashLoans={detail.cashLoans}
        products={detail.products}
        accounts={detail.accounts}
        cards={detail.products.cards}
        money={detail.moneyDisplay}
        drifts={detail.drifts}
        reconciliations={detail.reconciliations}
        recalculatePending={detail.recalculatePending}
        onRecalculate={detail.onRecalculate}
        onCreate={{
          account: openAccountSheet,
          card: openCardForm,
          loan: openLoanForm,
        }}
      />
      <InstitutionDetailOverlays
        institutionId={institutionId}
        isCash={detail.isCash}
        busy={removal.busy}
        institutions={detail.institutions}
        baseCurrency={detail.baseCurrency}
        display={detail.display}
        cash={detail.cash}
        sheets={sheets}
        dialogs={removal.dialogs}
        actions={{
          onEdit: () =>
            router.push(APP_ROUTES.app.financeInstitutionEdit(institutionId)),
          onNewAccount: openAccountSheet,
          onNewCard: openCardForm,
          onNewLoan: openLoanForm,
          onArchive: removal.requestArchive,
          onDelete: removal.requestDelete,
        }}
      />
    </>
  )
}
