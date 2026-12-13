"use client"

import { PermanentDeletionDialog } from "@/src/modules/finance/shared/components/permanent-deletion-dialog"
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
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import { ArchiveIcon, Trash2Icon, XIcon } from "lucide-react"
import type { ReactNode } from "react"

export type RecordRemovalDialog = {
  open: boolean
  onOpenChange: (open: boolean) => void
  pending: boolean
  onConfirm: () => void | Promise<void>
}

export type RecordRemovalDialogsProps = {
  name: string
  deleteDescription: ReactNode
  deleteDialog: RecordRemovalDialog
  archiveDialog?: RecordRemovalDialog
  permanentDeleteDialog?: RecordRemovalDialog
}

export function RecordRemovalDialogs({
  name,
  deleteDescription,
  deleteDialog,
  archiveDialog,
  permanentDeleteDialog,
}: RecordRemovalDialogsProps) {
  return (
    <>
      <AlertDialog
        open={deleteDialog.open}
        onOpenChange={(open) => {
          if (!open && !deleteDialog.pending) {
            deleteDialog.onOpenChange(false)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Trash2Icon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>¿Eliminar “{name}”?</AlertDialogTitle>
            <AlertDialogDescription>{deleteDescription}</AlertDialogDescription>
          </AlertDialogHeader>
          {archiveDialog ? (
            <Button
              type="button"
              variant="outline"
              disabled={deleteDialog.pending || archiveDialog.pending}
              className={cn("justify-start", PRESSABLE_CLASS)}
              onClick={() => void archiveDialog.onConfirm()}
            >
              <ArchiveIcon className="size-4 shrink-0" aria-hidden="true" />
              ¿Solo ocultarla? Archivar
            </Button>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteDialog.pending}>
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteDialog.pending}
              onClick={() => void deleteDialog.onConfirm()}
            >
              {deleteDialog.pending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
              )}
              {deleteDialog.pending ? "Eliminando…" : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {permanentDeleteDialog ? (
        <PermanentDeletionDialog name={name} dialog={permanentDeleteDialog} />
      ) : null}

      {archiveDialog ? (
        <AlertDialog
          open={archiveDialog.open}
          onOpenChange={(open) => {
            if (!open && !archiveDialog.pending) {
              archiveDialog.onOpenChange(false)
            }
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogMedia className="bg-muted text-muted-foreground">
                <ArchiveIcon aria-hidden="true" />
              </AlertDialogMedia>
              <AlertDialogTitle>¿Archivar “{name}”?</AlertDialogTitle>
              <AlertDialogDescription>
                Deja de aparecer en las listas. Puedes restaurarlo desde la
                papelera de reciclaje o con Deshacer.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={archiveDialog.pending}>
                <XIcon className="size-4 shrink-0" aria-hidden="true" />
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction
                disabled={archiveDialog.pending}
                onClick={() => void archiveDialog.onConfirm()}
              >
                {archiveDialog.pending ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <ArchiveIcon className="size-4 shrink-0" aria-hidden="true" />
                )}
                {archiveDialog.pending ? "Archivando…" : "Archivar"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}
    </>
  )
}
