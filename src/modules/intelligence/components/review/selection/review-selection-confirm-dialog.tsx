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
import type { ReviewVerdict } from "@/src/modules/intelligence/types/intelligence.types"
import { CheckCircle2Icon, CheckIcon, PencilIcon, XIcon } from "lucide-react"

type ReviewSelectionConfirmDialogProps = {
  requestedVerdict: ReviewVerdict | null
  messageCount: number
  pending: boolean
  onRequestChange: (verdict: ReviewVerdict | null) => void
  onConfirm: () => void
}

export function ReviewSelectionConfirmDialog({
  requestedVerdict,
  messageCount,
  pending,
  onRequestChange,
  onConfirm,
}: ReviewSelectionConfirmDialogProps) {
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
              <PencilIcon aria-hidden="true" />
            ) : (
              <CheckCircle2Icon aria-hidden="true" />
            )}
          </AlertDialogMedia>
          <AlertDialogTitle>
            ¿Verificar {messageCount}{" "}
            {messageCount === 1 ? "correo" : "correos"}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {requestedVerdict === "CORRECTED"
              ? "Se guardarán las etiquetas elegidas en cada correo seleccionado. La verificación no se puede deshacer."
              : "Se confirmará la clasificación actual de cada correo seleccionado. La verificación no se puede deshacer."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction disabled={pending} onClick={onConfirm}>
            {pending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <CheckIcon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {pending ? "Verificando..." : "Verificar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
