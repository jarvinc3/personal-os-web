"use client"

import { RotateCcwIcon, Trash2Icon, XIcon, type LucideIcon } from "lucide-react"

import type { ConfirmedBulkAction } from "@/src/modules/finance/transactions/lib/transaction/selection/transaction-bulk-actions"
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

type DialogCopy = {
  readonly icon: LucideIcon
  readonly mediaClassName: string
  readonly verb: string
  readonly pendingVerb: string
  readonly destructive: boolean
  readonly title: (count: number) => string
  readonly description: string
}

const DIALOG_COPY: Record<ConfirmedBulkAction, DialogCopy> = {
  delete: {
    icon: Trash2Icon,
    mediaClassName: "bg-destructive/10 text-destructive",
    verb: "Eliminar",
    pendingVerb: "Eliminando…",
    destructive: true,
    title: (count) =>
      count === 1
        ? "¿Eliminar este movimiento?"
        : `¿Eliminar ${count} movimientos?`,
    description: "Se mueven a la papelera y salen de la lista.",
  },
  reverse: {
    icon: RotateCcwIcon,
    mediaClassName: "bg-info/10 text-info",
    verb: "Reversar",
    pendingVerb: "Reversando…",
    destructive: false,
    title: (count) =>
      count === 1
        ? "¿Reversar este movimiento?"
        : `¿Reversar ${count} movimientos?`,
    description:
      "La reversión no se deshace: se crea una reversa por cada uno y los saldos cambian.",
  },
}

type TransactionBulkActionDialogProps = {
  action: ConfirmedBulkAction | null
  count: number
  running: boolean
  onConfirm: () => void
  onDismiss: () => void
}

/**
 * Confirma la tanda antes de correrla. El diálogo se queda abierto con sus dos
 * botones deshabilitados mientras las llamadas están en curso.
 */
export function TransactionBulkActionDialog({
  action,
  count,
  running,
  onConfirm,
  onDismiss,
}: TransactionBulkActionDialogProps) {
  const copy = action ? DIALOG_COPY[action] : null

  return (
    <AlertDialog
      open={copy !== null}
      onOpenChange={(next) => {
        if (!next && !running) {
          onDismiss()
        }
      }}
    >
      <AlertDialogContent>
        {copy ? (
          <>
            <AlertDialogHeader>
              <AlertDialogMedia className={copy.mediaClassName}>
                <copy.icon aria-hidden="true" />
              </AlertDialogMedia>
              <AlertDialogTitle>{copy.title(count)}</AlertDialogTitle>
              <AlertDialogDescription>
                {copy.description}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={running}>
                <XIcon className="size-4 shrink-0" aria-hidden="true" />
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction
                variant={copy.destructive ? "destructive" : "default"}
                disabled={running}
                onClick={onConfirm}
              >
                {running ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <copy.icon className="size-4 shrink-0" aria-hidden="true" />
                )}
                {running ? copy.pendingVerb : copy.verb}
              </AlertDialogAction>
            </AlertDialogFooter>
          </>
        ) : null}
      </AlertDialogContent>
    </AlertDialog>
  )
}
