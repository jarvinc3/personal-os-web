"use client"

import { Building2Icon } from "lucide-react"

import { InstitutionForm } from "@/src/modules/finance/institutions/components/institution-form"
import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"

type InstitutionEditScreenProps = {
  institutionId: string
}

export function InstitutionEditScreen({
  institutionId,
}: InstitutionEditScreenProps) {
  return (
    <FinanceGate>
      <InstitutionEditScreenBody institutionId={institutionId} />
    </FinanceGate>
  )
}

function InstitutionEditScreenBody({
  institutionId,
}: InstitutionEditScreenProps) {
  const { isEnabled } = useFinanceEnabled()
  const institutionsQuery = useInstitutions(isEnabled)
  const institution =
    (institutionsQuery.data ?? []).find((item) => item.id === institutionId) ??
    null

  const handleBack = useBackTo(APP_ROUTES.app.financeInstitution(institutionId))

  usePageHeader(
    {
      variant: "secondary",
      title: "Editar institución",
      onBack: handleBack,
    },
    [handleBack]
  )

  if (institutionsQuery.isPending && !institution) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (institutionsQuery.error) {
    return (
      <ErrorState
        message={financeLoadErrorMessage(institutionsQuery.error)}
        onRetry={() => void institutionsQuery.refetch()}
        isRetrying={institutionsQuery.isFetching}
      />
    )
  }

  if (!institution) {
    return (
      <MissingRecord
        icon={Building2Icon}
        title="No encontramos esta institución"
        description="Puede que se haya archivado o eliminado."
        backHref={APP_ROUTES.app.financeProducts}
        backLabel="Volver a Productos"
      />
    )
  }

  return (
    <InstitutionForm
      key={institution.id}
      institution={institution}
      onDone={handleBack}
    />
  )
}
