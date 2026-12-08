"use client"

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
import { RefreshCwIcon, XIcon } from "lucide-react"

type FinanceBaseCurrencyDialogProps = {
  open: boolean
  nextCurrency: string | null
  isPending: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function FinanceBaseCurrencyDialog({
  open,
  nextCurrency,
  isPending,
  onOpenChange,
  onConfirm,
}: FinanceBaseCurrencyDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-muted text-muted-foreground">
            <RefreshCwIcon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>
            ¿Cambiar la moneda principal a {nextCurrency}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Los importes en moneda base de tus transacciones y presupuestos se
            recalcularán con las tasas de cada fecha. Si falta una tasa, no se
            cambia nada.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction disabled={isPending} onClick={onConfirm}>
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <RefreshCwIcon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {isPending ? "Cambiando..." : "Cambiar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
