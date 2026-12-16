"use client"

import { CircleSlashIcon, XIcon } from "lucide-react"

import type { FinanceSubscription } from "@/src/modules/finance/shared/types/entities.types"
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

type SubscriptionCancelDialogProps = {
  subscription: Pick<FinanceSubscription, "name">
  open: boolean
  onOpenChange: (open: boolean) => void
  isPending: boolean
  onConfirm: () => void
}

export function SubscriptionCancelDialog({
  subscription,
  open,
  onOpenChange,
  isPending,
  onConfirm,
}: SubscriptionCancelDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!isPending) {
          onOpenChange(next)
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <CircleSlashIcon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>¿Cancelar {subscription.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            Se conserva el historial de pagos. Puedes reactivarla más tarde.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Volver
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={onConfirm}
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <CircleSlashIcon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {isPending ? "Cancelando…" : "Cancelar suscripción"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
