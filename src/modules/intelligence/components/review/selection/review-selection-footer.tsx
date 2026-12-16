import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import { DrawerFooter } from "@/src/shared/components/ui/drawer"
import { Spinner } from "@/src/shared/components/ui/spinner"
import type { ReviewVerdict } from "@/src/modules/intelligence/types/intelligence.types"
import { CheckIcon, PencilIcon } from "lucide-react"

type ReviewSelectionFooterProps = {
  pending: boolean
  pendingVerdict?: ReviewVerdict
  canCorrect: boolean
  hasSelection: boolean
  onRequest: (verdict: ReviewVerdict) => void
}

export function ReviewSelectionFooter({
  pending,
  pendingVerdict,
  canCorrect,
  hasSelection,
  onRequest,
}: ReviewSelectionFooterProps) {
  return (
    <DrawerFooter className={SHEET_FOOTER_CLASS}>
      <div className="flex w-full gap-2">
        <Button
          type="button"
          className="flex-1"
          onClick={() => onRequest("CONFIRMED")}
          disabled={pending || !hasSelection}
        >
          {pendingVerdict === "CONFIRMED" ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <CheckIcon data-icon="inline-start" />
          )}
          Confirmar
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={() => onRequest("CORRECTED")}
          disabled={pending || !hasSelection || !canCorrect}
        >
          {pendingVerdict === "CORRECTED" ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <PencilIcon data-icon="inline-start" />
          )}
          Corregir
        </Button>
      </div>
    </DrawerFooter>
  )
}
