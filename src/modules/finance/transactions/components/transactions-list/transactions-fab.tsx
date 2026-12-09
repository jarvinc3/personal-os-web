"use client"

import { useQueryClient } from "@tanstack/react-query"
import {
  ArrowLeftRightIcon,
  MinusIcon,
  PlusIcon,
  RefreshCwIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"

import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { FINANCE_TRANSACTIONS_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"
import { ExpandableFab } from "@/src/shared/components/fab/expandable-fab"
import {
  APP_ROUTES,
  financeTransactionNewHref,
} from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type TransactionsFabProps = {
  enabled: boolean
  hasTargets: boolean
  canTransfer: boolean
  isFetching: boolean
}

export function TransactionsFab({
  enabled,
  hasTargets,
  canTransfer,
  isFetching,
}: TransactionsFabProps) {
  const router = useRouter()
  const queryClient = useQueryClient()

  return (
    <ExpandableFab
      actions={[
        {
          icon: <MinusIcon />,
          label: "Gasto",
          onClick: () =>
            router.push(financeTransactionNewHref({ type: "DEBIT" })),
          disabled: !enabled || !hasTargets,
          color: "bg-destructive",
        },
        {
          icon: <PlusIcon />,
          label: "Ingreso",
          onClick: () =>
            router.push(financeTransactionNewHref({ type: "CREDIT" })),
          disabled: !enabled || !hasTargets,
          color: "bg-success",
        },
        {
          icon: <ArrowLeftRightIcon />,
          label: "Transferir",
          onClick: () => router.push(APP_ROUTES.app.financeTransferNew),
          disabled: !enabled || !canTransfer,
          color: "bg-blue-500",
        },
        {
          icon: <RefreshCwIcon />,
          label: "Actualizar",
          onClick: () => {
            void queryClient
              .invalidateQueries({ queryKey: FINANCE_TRANSACTIONS_QUERY_KEY })
              .then(() => {
                appToast.success({ text1: "Movimientos actualizados" })
              })
              .catch((error: unknown) => {
                appToast.error({ text1: financeErrorMessage(error) })
              })
          },
          disabled: !enabled || isFetching,
          color: "bg-primary",
          foreground: "text-primary-foreground",
        },
      ]}
    />
  )
}
