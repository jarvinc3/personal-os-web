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
import { ExternalLinkIcon, XIcon } from "lucide-react"

type GmailConnectGoogleDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onContinue: () => void
}

/**
 * La app OAuth de Gmail todavía no está verificada, así que Google muestra su
 * propio aviso. Se explica antes de salir para que nadie abandone el flujo
 * cuando lo vea.
 */
export function GmailConnectGoogleDialog({
  open,
  onOpenChange,
  onContinue,
}: GmailConnectGoogleDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Continuar a Google?</AlertDialogTitle>
          <AlertDialogDescription>
            Google mostrará el aviso «Google no verificó esta app» porque la
            autorización de Gmail todavía no está verificada. Es seguro
            continuar: pulsa «Configuración avanzada» y luego «Ir a Personal
            OS».
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction onClick={onContinue}>
            <ExternalLinkIcon className="size-4 shrink-0" aria-hidden="true" />
            Continuar con Google
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
