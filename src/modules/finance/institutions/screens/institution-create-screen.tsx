"use client"

import { useRouter } from "next/navigation"

import { InstitutionForm } from "@/src/modules/finance/institutions/components/institution-form"
import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"

export function InstitutionCreateScreen() {
  return (
    <FinanceGate>
      <InstitutionCreateScreenBody />
    </FinanceGate>
  )
}

function InstitutionCreateScreenBody() {
  const router = useRouter()
  const handleBack = useBackTo(APP_ROUTES.app.financeProducts)

  usePageHeader(
    {
      variant: "secondary",
      title: "Nueva institución",
      onBack: handleBack,
    },
    [handleBack]
  )

  return (
    <InstitutionForm
      onDone={handleBack}
      onAddProduct={(choice, institutionId) => {
        if (choice === "loan") {
          router.push(
            `${APP_ROUTES.app.financeLoanNew}?institutionId=${institutionId}`
          )
          return
        }
        if (choice === "card") {
          router.push(
            `${APP_ROUTES.app.financeCardNew}?institutionId=${institutionId}`
          )
          return
        }
        router.push(
          `${APP_ROUTES.app.financeInstitution(institutionId)}?sheet=${FINANCE_SHEET_KEYS.account}`
        )
      }}
    />
  )
}
