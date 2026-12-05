"use client"

import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { TransferForm } from "@/src/modules/finance/transactions/components/transfer-form/transfer-form"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"

export function TransferCreateScreen() {
  return (
    <FinanceGate>
      <TransferCreateScreenBody />
    </FinanceGate>
  )
}

function TransferCreateScreenBody() {
  const { isEnabled, config, formatLocale } = useFinanceEnabled()

  const handleBack = useBackTo(APP_ROUTES.app.financeTransactions)

  usePageHeader(
    {
      variant: "secondary",
      title: "Nueva transferencia",
      onBack: handleBack,
    },
    [handleBack]
  )

  return (
    <TransferForm
      defaultCurrency={config.baseCurrency}
      enabled={isEnabled}
      display={{
        currency: config.baseCurrency,
        showCents: config.display.showCents,
        compactNumbers: config.display.compactNumbers,
        locale: formatLocale,
      }}
      defaultAccountId={config.defaultAccountId}
      onDone={handleBack}
    />
  )
}
