"use client"

import { Trash2Icon, XIcon } from "lucide-react"

import type { EmailProductProposal } from "@/src/modules/finance/shared/types/entities.types"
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

type ProposalDiscardDialogProps = {
  proposal: EmailProductProposal | null
  isPending: boolean
  onDismiss: () => void
  onConfirm: () => void
}

export function ProposalDiscardDialog({
  proposal,
  isPending,
  onDismiss,
  onConfirm,
}: ProposalDiscardDialogProps) {
  return (
    <AlertDialog
      open={Boolean(proposal)}
      onOpenChange={(open) => {
        if (!open && !isPending) {
          onDismiss()
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Trash2Icon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>
            ¿Descartar {proposal?.draft.name ?? "la propuesta"}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            No se crea ningún producto. La propuesta queda fuera de la lista y
            no se puede recuperar.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={onConfirm}
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
            )}
            Descartar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
