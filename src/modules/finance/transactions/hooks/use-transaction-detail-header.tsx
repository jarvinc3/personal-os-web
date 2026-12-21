"use client"

import { MoreVerticalIcon } from "lucide-react"
import { useMemo } from "react"

import { isTransferTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import {
  transactionDetailAccentColor,
  transferOperationLabel,
} from "@/src/modules/finance/transactions/lib/transaction/transaction-detail"
import { Button } from "@/src/shared/components/ui/button"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/format/accent-gradient"

type TransactionDetailHeaderOptions = {
  transaction: FinanceTransaction | undefined
  setOpenOptions: (open: boolean) => void
}

export function useTransactionDetailHeader({
  transaction,
  setOpenOptions,
}: TransactionDetailHeaderOptions) {
  // El setter de la hoja llega estable: una acción nueva en cada render
  // reescribe el estado del encabezado y React corta la vista por bucle (#779).
  const headerActions = useMemo(
    () => (
      <Button
        variant="outline"
        size="icon"
        className="size-9 rounded-full"
        aria-label="Opciones del movimiento"
        onClick={() => setOpenOptions(true)}
      >
        <MoreVerticalIcon className="size-4.5" />
      </Button>
    ),
    [setOpenOptions]
  )

  const handleBack = useBackTo(APP_ROUTES.app.financeTransactions)
  const title =
    transaction && isTransferTransaction(transaction)
      ? transferOperationLabel(transaction)
      : "Movimiento"
  const accentColor = transaction
    ? transactionDetailAccentColor(transaction)
    : ACCENT_FALLBACK_COLOR

  usePageHeader(
    {
      variant: "secondary",
      title,
      onBack: handleBack,
      actions: headerActions,
      accentColor,
    },
    [handleBack, title, headerActions, accentColor]
  )
}
