"use client"

import { BanIcon, XIcon } from "lucide-react"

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

type ReceivableShareRevokeDialogProps = {
  open: boolean
  isRevoking: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function ReceivableShareRevokeDialog({
  open,
  isRevoking,
  onOpenChange,
  onConfirm,
}: ReceivableShareRevokeDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!isRevoking) {
          onOpenChange(next)
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <BanIcon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>¿Revocar el link?</AlertDialogTitle>
          <AlertDialogDescription>
            Quien lo tenga abierto dejará de ver los cobros.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isRevoking}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isRevoking}
            onClick={onConfirm}
          >
            {isRevoking ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <BanIcon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {isRevoking ? "Revocando..." : "Revocar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
