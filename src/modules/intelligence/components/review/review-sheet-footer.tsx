import type { AiHumanVerificationInput } from "@/src/modules/intelligence/types/intelligence.types"
import { Button } from "@/src/shared/components/ui/button"
import { DrawerFooter } from "@/src/shared/components/ui/drawer"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { Check, Pencil, X } from "lucide-react"

type ReviewSheetFooterProps = {
  pendingVerdict?: AiHumanVerificationInput["verdict"]
  canCorrect: boolean
  notes: string
  onSubmit: (verdict: AiHumanVerificationInput["verdict"]) => void
}

export function ReviewSheetFooter({
  pendingVerdict,
  canCorrect,
  notes,
  onSubmit,
}: ReviewSheetFooterProps) {
  const isPending = pendingVerdict !== undefined

  return (
    <DrawerFooter className={SHEET_FOOTER_CLASS}>
      <div className="flex w-full gap-2">
        <Button
          type="button"
          className="flex-1"
          onClick={() => onSubmit("CONFIRMED")}
          disabled={isPending}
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
          onClick={() => onSubmit("CORRECTED")}
          disabled={!canCorrect || isPending}
        >
          {pendingVerdict === "CORRECTED" ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <Pencil data-icon="inline-start" />
          )}
          Corregir
        </Button>
        <Button
          type="button"
          variant="destructive"
          className="flex-1"
          onClick={() => onSubmit("REJECTED")}
          disabled={isPending || !notes.trim()}
        >
          {pendingVerdict === "REJECTED" ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <X data-icon="inline-start" />
          )}
          Rechazar
        </Button>
      </div>
    </DrawerFooter>
  )
}
