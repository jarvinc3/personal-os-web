"use client"

import { useSearchParams } from "next/navigation"

import { CardForm } from "@/src/modules/finance/cards/components/card-form"
import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"

export function CardCreateScreen() {
  return (
    <FinanceGate>
      <CardCreateScreenBody />
    </FinanceGate>
  )
}

function CardCreateScreenBody() {
  const searchParams = useSearchParams()
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const institutionsQuery = useInstitutions(isEnabled)
  const accountsQuery = useAccounts(isEnabled)

  const handleBack = useBackTo(APP_ROUTES.app.financeProducts)

  usePageHeader(
    { variant: "secondary", title: "Nueva tarjeta", onBack: handleBack },
    [handleBack]
  )

  return (
    <CardForm
      institutions={institutionsQuery.data ?? []}
      accounts={accountsQuery.data ?? []}
      defaultCurrency={config.baseCurrency}
      defaultInstitutionId={searchParams.get("institutionId") ?? undefined}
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
