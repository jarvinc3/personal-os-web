import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import type { AiReviewGroupVerdict } from "@/src/modules/intelligence/types/intelligence.types"
import { Button } from "@/src/shared/components/ui/button"
import { DrawerFooter } from "@/src/shared/components/ui/drawer"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { Check, Pencil, X } from "lucide-react"

type ReviewGroupBatchFooterProps = {
  result: boolean
  verifiable: number
  canCorrect: boolean
  pending: boolean
  pendingVerdict?: AiReviewGroupVerdict
  onClose: () => void
  onRequest: (verdict: AiReviewGroupVerdict) => void
}

export function ReviewGroupBatchFooter({
  result,
  verifiable,
  canCorrect,
  pending,
  pendingVerdict,
  onClose,
  onRequest,
}: ReviewGroupBatchFooterProps) {
  return (
    <DrawerFooter className={SHEET_FOOTER_CLASS}>
      <Button
        type="button"
        variant="outline"
        className="flex-1"
        onClick={onClose}
        disabled={pending}
      >
        <X className="size-4 shrink-0" aria-hidden="true" />
        {result ? "Cerrar" : "Cancelar"}
      </Button>
      {result ? null : (
        <div className="flex w-full gap-2">
          <Button
            type="button"
            className="flex-1"
            onClick={() => onRequest("CONFIRMED")}
            disabled={pending || verifiable === 0}
          >
            {pendingVerdict === "CONFIRMED" ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Check data-icon="inline-start" />
            )}
            Confirmar
          </Button>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onRequest("CORRECTED")}
            disabled={pending || verifiable === 0 || !canCorrect}
          >
            {pendingVerdict === "CORRECTED" ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Pencil data-icon="inline-start" />
            )}
            Corregir
          </Button>
        </div>
      )}
    </DrawerFooter>
  )
}
