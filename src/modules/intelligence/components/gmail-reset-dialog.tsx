"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/src/shared/components/ui/alert-dialog"

type GmailResetDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  importScope: string
  pending: boolean
  onConfirm: () => void
}

/** Confirmation of wiping the imported mail before syncing again. */
export function GmailResetDialog({
  open,
  onOpenChange,
  importScope,
  pending,
  onConfirm,
}: GmailResetDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Vaciar el correo importado?</AlertDialogTitle>
          <AlertDialogDescription>
            Se borrarán los mensajes importados, sus particiones y revisiones,
            observaciones y ejecuciones de correo. Gmail seguirá conectado;
            después volveremos a sincronizar {importScope}.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={pending}
            onClick={(event) => {
              event.preventDefault()
              onConfirm()
            }}
          >
            {pending ? "Reiniciando…" : "Vaciar y sincronizar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
