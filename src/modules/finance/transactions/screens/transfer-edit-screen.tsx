"use client"

import { ArrowLeftRightIcon } from "lucide-react"

import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useTransaction } from "@/src/modules/finance/shared/hooks/transactions/use-transactions"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { isAccountTransferTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import { TransferForm } from "@/src/modules/finance/transactions/components/transfer-form/transfer-form"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"

type TransferEditScreenProps = {
  transactionId: string
}

export function TransferEditScreen({ transactionId }: TransferEditScreenProps) {
  return (
    <FinanceGate>
      <TransferEditScreenBody transactionId={transactionId} />
    </FinanceGate>
  )
}

function TransferEditScreenBody({ transactionId }: TransferEditScreenProps) {
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const detailQuery = useTransaction(isEnabled, transactionId)
  const transfer = detailQuery.data ?? null

  const handleBack = useBackTo(APP_ROUTES.app.financeTransaction(transactionId))

  usePageHeader(
    {
      variant: "secondary",
      title: "Editar transferencia",
      onBack: handleBack,
    },
    [handleBack]
  )

  if (detailQuery.isPending && !transfer) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (detailQuery.error) {
    return (
      <ErrorState
        message={financeLoadErrorMessage(detailQuery.error)}
        onRetry={() => void detailQuery.refetch()}
        isRetrying={detailQuery.isFetching}
      />
    )
  }

  if (!transfer || !isAccountTransferTransaction(transfer)) {
    return (
      <MissingRecord
        icon={ArrowLeftRightIcon}
        title="No encontramos esta transferencia"
        description="Puede que se haya eliminado."
        backHref={APP_ROUTES.app.financeTransactions}
        backLabel="Volver a Movimientos"
      />
    )
  }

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
      transfer={transfer}
      defaultAccountId={config.defaultAccountId}
      onDone={handleBack}
    />
  )
}
