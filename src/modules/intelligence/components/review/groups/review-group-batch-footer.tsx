import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import type { AiReviewGroupVerdict } from "@/src/modules/intelligence/types/intelligence.types"
import { Button } from "@/src/shared/components/ui/button"
import { DrawerFooter } from "@/src/shared/components/ui/drawer"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { Check, Pencil } from "lucide-react"

type ReviewGroupBatchFooterProps = {
  verifiable: number
  canCorrect: boolean
  pending: boolean
  pendingVerdict?: AiReviewGroupVerdict
  onRequest: (verdict: AiReviewGroupVerdict) => void
}

export function ReviewGroupBatchFooter({
  verifiable,
  canCorrect,
  pending,
  pendingVerdict,
  onRequest,
}: ReviewGroupBatchFooterProps) {
  return (
    <DrawerFooter className={SHEET_FOOTER_CLASS}>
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
    </DrawerFooter>
  )
}
