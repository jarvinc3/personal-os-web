"use client"

import type { SavingsGoalActions } from "@/src/modules/finance/savings-goals/hooks/use-savings-goal-actions"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/src/shared/components/ui/alert-dialog"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { Trash2Icon, XIcon } from "lucide-react"

type SavingsGoalContributionDeleteDialogProps = {
  money: FinanceMoneyDisplay
  contributionDelete: SavingsGoalActions["contributionDelete"]
}

/** Confirmation of deleting one contribution of the goal. */
export function SavingsGoalContributionDeleteDialog({
  money,
  contributionDelete,
}: SavingsGoalContributionDeleteDialogProps) {
  return (
    <AlertDialog
      open={contributionDelete.open}
      onOpenChange={contributionDelete.onOpenChange}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Trash2Icon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>
            ¿Eliminar “
            {contributionDelete.contribution
              ? formatFinanceMoney(
                  contributionDelete.contribution.amount,
                  money
                )
              : "el aporte"}
            ”?
          </AlertDialogTitle>
          <AlertDialogDescription>
            El saldo de la meta baja. No se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={contributionDelete.pending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={contributionDelete.pending}
            onClick={() => void contributionDelete.onConfirm()}
          >
            {contributionDelete.pending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {contributionDelete.pending ? "Eliminando..." : "Eliminar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
