"use client"

import { useSearchParams } from "next/navigation"

import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { LoanWizard } from "@/src/modules/finance/loans/components/loan-wizard"
import { loanWizardPrefill } from "@/src/modules/finance/loans/lib/loan-form"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"

export function LoanCreateScreen() {
  return (
    <FinanceGate>
      <LoanCreateScreenBody />
    </FinanceGate>
  )
}

function LoanCreateScreenBody() {
  const searchParams = useSearchParams()
  const { config, formatLocale } = useFinanceEnabled()
  const defaultInstitutionId = searchParams.get("institutionId") ?? CATALOG_NONE
  const prefill = loanWizardPrefill(searchParams)

  const handleBack = useBackTo(APP_ROUTES.app.financePlanning)

  usePageHeader(
    {
      variant: "secondary",
      title: "Nuevo préstamo",
      onBack: handleBack,
    },
    [handleBack]
  )

  return (
    <LoanWizard
      defaultCurrency={config.baseCurrency}
      defaultInstitutionId={defaultInstitutionId}
      prefill={prefill}
      display={{
        currency: config.baseCurrency,
        showCents: config.display.showCents,
        compactNumbers: config.display.compactNumbers,
        locale: formatLocale,
      }}
      onDone={handleBack}
    />
  )
}
