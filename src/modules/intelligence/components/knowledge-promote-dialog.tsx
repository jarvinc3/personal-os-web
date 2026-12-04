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
import { ShieldCheck, XIcon } from "lucide-react"

type KnowledgePromoteDialogProps = {
  admin: KnowledgeAdminState
}

/** Confirmation of promoting one knowledge item to everyone. */
export function KnowledgePromoteDialog({ admin }: KnowledgePromoteDialogProps) {
  return (
    <AlertDialog
      open={admin.promoting !== null}
      onOpenChange={admin.closePromote}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-muted text-muted-foreground">
            <ShieldCheck aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>
            ¿Promover{" "}
            {admin.promoting
              ? knowledgeTitle(admin.promoting)
              : "este conocimiento"}
            ?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Quedará activo para todos y se conservará en los rebuilds. Puedes
            revertirlo después.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={admin.promotePending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={admin.promotePending}
            onClick={admin.confirmPromote}
          >
            {admin.promotePending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
            )}
            {admin.promotePending ? "Promoviendo..." : "Promover"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
