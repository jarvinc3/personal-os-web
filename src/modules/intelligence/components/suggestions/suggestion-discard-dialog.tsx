"use client"

import { SparklesIcon, Trash2Icon, XIcon } from "lucide-react"

import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"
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
import { Spinner } from "@/src/shared/components/ui/spinner"

type SuggestionDiscardDialogProps = {
  suggestion: ViewSuggestion | null
  viewLabel: string
  pending: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function SuggestionDiscardDialog({
  suggestion,
  viewLabel,
  pending,
  onCancel,
  onConfirm,
}: SuggestionDiscardDialogProps) {
  return (
    <AlertDialog
      open={suggestion !== null}
      onOpenChange={(open) => {
        if (!open && !pending) {
          onCancel()
        }
      }}
    >
      <AlertDialogContent layerClassName="z-[100]">
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <SparklesIcon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>¿Descartar esta sugerencia?</AlertDialogTitle>
          <AlertDialogDescription>
            No volverá a aparecer en {viewLabel}. Esta acción no se puede
            deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <Button variant="destructive" disabled={pending} onClick={onConfirm}>
            {pending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {pending ? "Descartando…" : "Descartar"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
