"use client"

import { useAccountRemoval } from "@/src/modules/finance/accounts"
import { useCardRemoval } from "@/src/modules/finance/cards"
import { InstitutionDetailContent } from "@/src/modules/finance/institutions/components/institution-detail-content"
import { InstitutionDetailOverlays } from "@/src/modules/finance/institutions/components/institution-detail-overlays"
import { useInstitutionDetail } from "@/src/modules/finance/institutions/hooks/use-institution-detail"
import { useInstitutionDetailHeader } from "@/src/modules/finance/institutions/hooks/use-institution-detail-header"
import { useInstitutionDetailSheets } from "@/src/modules/finance/institutions/hooks/use-institution-detail-sheets"
import { useInstitutionRowOptions } from "@/src/modules/finance/institutions/hooks/use-institution-row-options"
import { useInstitutionRemoval } from "@/src/modules/finance/institutions/hooks/use-institution-removal"
import {
  institutionCardFormHref,
  institutionLoanFormHref,
} from "@/src/modules/finance/institutions/lib/institution-form-links"
import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { Building2Icon } from "lucide-react"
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
  const accountRemoval = useAccountRemoval({ stayOnPage: true })
  const cardRemoval = useCardRemoval({ stayOnPage: true })
  const rowOptions = useInstitutionRowOptions({
    sheets,
    accountRemoval,
    cardRemoval,
  })
  useInstitutionDetailHeader({
    detail,
    onOpenOptions: () => sheets.options.setOpen(true),
  })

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

  const openAccount = () => sheets.accountSheets.account.setOpen(true, null)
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
            sheets.cardSheets.cardBalance.setOpen(
              true,
              detail.incompleteCard.id
            )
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
          account: openAccount,
          card: openCardForm,
          loan: openLoanForm,
        }}
        accountOptions={rowOptions.accountOptions}
        cardOptions={rowOptions.cardOptions}
      />
      <InstitutionDetailOverlays
        institutionId={institutionId}
        isCash={detail.isCash}
        institutionType={institution.type}
        busy={removal.busy}
        institutions={detail.institutions}
        accounts={detail.accounts}
        baseCurrency={detail.baseCurrency}
        display={detail.display}
        cash={detail.cash}
        sheets={sheets}
        dialogs={removal.dialogs}
        accountDialogs={accountRemoval.dialogs}
        cardDialogs={cardRemoval.dialogs}
        actions={{
          onEdit: () =>
            router.push(APP_ROUTES.app.financeInstitutionEdit(institutionId)),
          onNewAccount: openAccount,
          onNewCard: openCardForm,
          onNewLoan: openLoanForm,
          onArchive: removal.requestArchive,
          onDelete: removal.requestDelete,
        }}
      />
    </>
  )
}
