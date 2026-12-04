"use client"

import type { MerchantMergeState } from "@/src/modules/finance/merchants/hooks/use-merchant-merge"
import type { FinanceMerchant } from "@/src/modules/finance/shared/types/entities"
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
import { GitMergeIcon, XIcon } from "lucide-react"

type MerchantMergeDialogProps = {
  merchant: FinanceMerchant
  merge: MerchantMergeState
}

/** Confirmation of merging the open merchant into the chosen one. */
export function MerchantMergeDialog({
  merchant,
  merge,
}: MerchantMergeDialogProps) {
  return (
    <AlertDialog
      open={merge.target !== null}
      onOpenChange={(open) => {
        if (!open && !merge.pending) {
          merge.onSelect(null)
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <GitMergeIcon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>
            ¿Unir {merchant.name} en {merge.target?.name}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Los movimientos de {merchant.name} pasarán a {merge.target?.name}.
            El comercio original desaparece. No se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={merge.pending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={merge.pending}
            onClick={() => void merge.onConfirm()}
          >
            {merge.pending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <GitMergeIcon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {merge.pending ? "Uniendo..." : "Unir"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
