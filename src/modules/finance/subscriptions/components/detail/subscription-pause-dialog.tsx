"use client"

import { PauseIcon, XIcon } from "lucide-react"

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

type SubscriptionPauseDialogProps = {
  subscription: Pick<FinanceSubscription, "name">
  open: boolean
  onOpenChange: (open: boolean) => void
  isPending: boolean
  onConfirm: () => void
}

export function SubscriptionPauseDialog({
  subscription,
  open,
  onOpenChange,
  isPending,
  onConfirm,
}: SubscriptionPauseDialogProps) {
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
          <AlertDialogMedia className="bg-muted text-muted-foreground">
            <PauseIcon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>¿Pausar {subscription.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            Mientras esté pausada no se registrarán cobros ni recordatorios.
            Puedes reanudarla cuando quieras.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Volver
          </AlertDialogCancel>
          <AlertDialogAction disabled={isPending} onClick={onConfirm}>
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <PauseIcon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {isPending ? "Pausando…" : "Pausar suscripción"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
