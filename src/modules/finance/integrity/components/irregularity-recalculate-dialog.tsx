"use client"

import { RefreshCwIcon, XIcon } from "lucide-react"

import type { FinanceBalanceDrift } from "@/src/modules/finance/shared/types/entities.types"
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

type IrregularityRecalculateDialogProps = {
  drift: FinanceBalanceDrift | null
  pending: boolean
  onOpenChange: (drift: FinanceBalanceDrift | null) => void
  onConfirm: (drift: FinanceBalanceDrift) => void
}

export function IrregularityRecalculateDialog({
  drift,
  pending,
  onOpenChange,
  onConfirm,
}: IrregularityRecalculateDialogProps) {
  return (
    <AlertDialog
      open={drift !== null}
      onOpenChange={(open) => {
        if (!open && !pending) {
          onOpenChange(null)
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-muted text-muted-foreground">
            <RefreshCwIcon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>¿Recalcular el saldo?</AlertDialogTitle>
          <AlertDialogDescription>
            El saldo guardado se corrige a la suma de los movimientos
            confirmados. No se crea ningún movimiento.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={pending}
            onClick={() => {
              if (drift) {
                onConfirm(drift)
                onOpenChange(null)
              }
            }}
          >
            {pending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <RefreshCwIcon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {pending ? "Recalculando..." : "Recalcular"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
