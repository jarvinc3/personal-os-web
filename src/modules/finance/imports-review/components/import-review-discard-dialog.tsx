"use client"

import { NotebookText, Trash2Icon, XIcon } from "lucide-react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/src/shared/components/ui/alert-dialog"
import { Button } from "@/src/shared/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/src/shared/components/ui/field"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { Textarea } from "@/src/shared/components/ui/textarea"

const DISCARD_REASON_ID = "import-review-discard-reason"
const DISCARD_REASON_HINT_ID = "import-review-discard-reason-hint"
const DISCARD_REASON_MAX_LENGTH = 500

type ImportReviewDiscardDialogProps = {
  open: boolean
  reason: string
  isPending: boolean
  onReasonChange: (reason: string) => void
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function ImportReviewDiscardDialog({
  open,
  reason,
  isPending,
  onReasonChange,
  onOpenChange,
  onConfirm,
}: ImportReviewDiscardDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isPending) {
          onOpenChange(nextOpen)
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Trash2Icon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>¿Descartar el import?</AlertDialogTitle>
          <AlertDialogDescription>
            No se crea ningún movimiento. El import sale de la cola y no se
            puede recuperar.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <Field>
          <FieldLabel htmlFor={DISCARD_REASON_ID}>
            <NotebookText className="size-4 shrink-0" aria-hidden="true" />
            Motivo obligatorio
          </FieldLabel>
          <Textarea
            id={DISCARD_REASON_ID}
            value={reason}
            rows={3}
            maxLength={DISCARD_REASON_MAX_LENGTH}
            disabled={isPending}
            aria-describedby={DISCARD_REASON_HINT_ID}
            onChange={(event) => onReasonChange(event.target.value)}
          />
          <FieldDescription id={DISCARD_REASON_HINT_ID}>
            Hasta {DISCARD_REASON_MAX_LENGTH} caracteres.
          </FieldDescription>
        </Field>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={isPending || reason.trim().length === 0}
            onClick={onConfirm}
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {isPending ? "Descartando…" : "Descartar"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
