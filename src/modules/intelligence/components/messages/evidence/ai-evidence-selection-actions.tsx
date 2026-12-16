import { Button } from "@/src/shared/components/ui/button"
import { CheckCircle2, Focus, X } from "lucide-react"

type ReviewSelectionActionsProps = {
  selectionMode: boolean
  selectedCount: number
  onOpenFocus: () => void
  onCancelSelection: () => void
  onVerifySelection: () => void
}

export function ReviewSelectionActions({
  selectionMode,
  selectedCount,
  onOpenFocus,
  onCancelSelection,
  onVerifySelection,
}: ReviewSelectionActionsProps) {
  return (
    <div className="flex flex-wrap justify-between gap-2">
      <Button type="button" size="sm" variant="outline" onClick={onOpenFocus}>
        <Focus data-icon="inline-start" /> Modo foco
      </Button>
      {selectionMode ? (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            aria-pressed
            onClick={onCancelSelection}
          >
            <X data-icon="inline-start" />
            Cancelar selección
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onVerifySelection}
            disabled={selectedCount === 0}
          >
            <CheckCircle2 data-icon="inline-start" /> Verificar
            {selectedCount ? ` (${selectedCount})` : " selección"}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
