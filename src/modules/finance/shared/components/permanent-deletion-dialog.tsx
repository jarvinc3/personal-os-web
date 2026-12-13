"use client"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import {
  PERMANENT_DELETION_DESCRIPTION,
  permanentDeletionTitle,
} from "@/src/modules/finance/shared/lib/query/permanent-deletion"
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
import { AlertTriangleIcon, Trash2Icon, XIcon } from "lucide-react"

type PermanentDeletionDialogProps = {
  name: string
  dialog: RecordRemovalDialog
}

/**
 * La salida cuando la papelera rechaza el borrado por tamaño: avisa del límite,
 * de que no quedó nada borrado y de que el reintento no se podrá restaurar.
 */
export function PermanentDeletionDialog({
  name,
  dialog,
}: PermanentDeletionDialogProps) {
  return (
    <AlertDialog
      open={dialog.open}
      onOpenChange={(open) => {
        if (!open && !dialog.pending) {
          dialog.onOpenChange(false)
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <AlertTriangleIcon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>{permanentDeletionTitle(name)}</AlertDialogTitle>
          <AlertDialogDescription>
            {PERMANENT_DELETION_DESCRIPTION}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={dialog.pending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={dialog.pending}
            onClick={() => void dialog.onConfirm()}
          >
            {dialog.pending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {dialog.pending ? "Eliminando…" : "Eliminar para siempre"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
