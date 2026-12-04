"use client"

import type { KnowledgeAdminState } from "@/src/modules/intelligence/hooks/use-knowledge-admin"
import { knowledgeTitle } from "@/src/modules/intelligence/knowledge"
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
import { Undo2, XIcon } from "lucide-react"

type KnowledgeRevertDialogProps = {
  admin: KnowledgeAdminState
}

/** Confirmation of reverting one promoted knowledge item. */
export function KnowledgeRevertDialog({ admin }: KnowledgeRevertDialogProps) {
  return (
    <AlertDialog
      open={admin.reverting !== null}
      onOpenChange={admin.closeRevert}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Undo2 aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>
            ¿Revertir{" "}
            {admin.reverting
              ? knowledgeTitle(admin.reverting)
              : "esta promoción"}
            ?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Dejará de aplicarse a todos y quedará bloqueado. La evidencia se
            conserva.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={admin.revertPending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={admin.revertPending}
            onClick={admin.confirmRevert}
          >
            {admin.revertPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Undo2 className="size-4 shrink-0" aria-hidden="true" />
            )}
            {admin.revertPending ? "Revirtiendo..." : "Revertir"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
