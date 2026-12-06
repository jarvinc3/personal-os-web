import { countLabel } from "@/src/modules/intelligence/lib/review/review-groups"
import type {
  AiReviewGroup,
  AiReviewGroupVerdict,
} from "@/src/modules/intelligence/types/intelligence.types"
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
import { Check, Pencil, X } from "lucide-react"

type ReviewGroupBatchDialogProps = {
  requestedVerdict: AiReviewGroupVerdict | null
  group: AiReviewGroup | null
  verifiable: number
  pending: boolean
  onRequestChange: (verdict: AiReviewGroupVerdict | null) => void
  onConfirm: () => void
}

export function ReviewGroupBatchDialog({
  requestedVerdict,
  group,
  verifiable,
  pending,
  onRequestChange,
  onConfirm,
}: ReviewGroupBatchDialogProps) {
  return (
    <AlertDialog
      open={requestedVerdict !== null}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !pending) {
          onRequestChange(null)
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-muted text-muted-foreground">
            {requestedVerdict === "CORRECTED" ? (
              <Pencil aria-hidden="true" />
            ) : (
              <Check aria-hidden="true" />
            )}
          </AlertDialogMedia>
          <AlertDialogTitle>
            {group
              ? `¿Verificar ${countLabel(verifiable, "correo", "correos")} de ${group.fromAddress}?`
              : "¿Verificar el lote?"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {requestedVerdict === "CORRECTED"
              ? `Se registra la corrección con las etiquetas elegidas en ${countLabel(verifiable, "correo pendiente", "correos pendientes")}. `
              : `Se registra la verificación en ${countLabel(verifiable, "correo pendiente", "correos pendientes")}. `}
            {group && group.pendingHoldout > 0
              ? `${countLabel(group.pendingHoldout, "HOLDOUT queda", "HOLDOUT quedan")} fuera del lote y siguen en la cola individual. `
              : null}
            La verificación no se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>
            <X className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction disabled={pending} onClick={onConfirm}>
            {pending ? (
              <Spinner data-icon="inline-start" />
            ) : requestedVerdict === "CORRECTED" ? (
              <Pencil className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <Check className="size-4 shrink-0" aria-hidden="true" />
            )}
            {pending ? "Verificando..." : "Verificar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
