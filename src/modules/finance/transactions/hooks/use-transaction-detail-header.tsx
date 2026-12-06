"use client"

import { MoreVerticalIcon } from "lucide-react"
import { useMemo } from "react"

import { isTransferTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions-query"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { Button } from "@/src/shared/components/ui/button"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/format/accent-gradient"

type TransactionDetailHeaderOptions = {
  transaction: FinanceTransaction | undefined
  onOpenOptions: () => void
}

/** Cabecera secundaria del detalle: atrás y el menú del movimiento. */
export function useTransactionDetailHeader({
  transaction,
  onOpenOptions,
}: TransactionDetailHeaderOptions) {
  const headerActions = useMemo(
    () => (
      <Button
        variant="outline"
        size="icon"
        className="size-9 rounded-full"
        aria-label="Opciones del movimiento"
        onClick={onOpenOptions}
      >
        <MoreVerticalIcon className="size-4.5" />
      </Button>
    ),
    [onOpenOptions]
  )

  const handleBack = useBackTo(APP_ROUTES.app.financeTransactions)

  usePageHeader(
    {
      variant: "secondary",
      title:
        transaction && isTransferTransaction(transaction)
          ? "Transferencia"
          : "Movimiento",
      onBack: handleBack,
      actions: headerActions,
      accentColor: ACCENT_FALLBACK_COLOR,
    },
    [handleBack, transaction, headerActions]
  )
}
