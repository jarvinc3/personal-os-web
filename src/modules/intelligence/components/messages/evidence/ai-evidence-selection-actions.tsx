import { Button } from "@/src/shared/components/ui/button"
import { Check, CheckCircle2, Focus, X } from "lucide-react"

type ReviewSelectionActionsProps = {
  selectionMode: boolean
  selectedCount: number
  onOpenFocus: () => void
  onToggleSelectionMode: () => void
  onVerifySelection: () => void
}

export function ReviewSelectionActions({
  selectionMode,
  selectedCount,
  onOpenFocus,
  onToggleSelectionMode,
  onVerifySelection,
}: ReviewSelectionActionsProps) {
  return (
    <div className="flex flex-wrap justify-between gap-2">
      <Button type="button" size="sm" variant="outline" onClick={onOpenFocus}>
        <Focus data-icon="inline-start" /> Modo foco
      </Button>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant={selectionMode ? "secondary" : "outline"}
          aria-pressed={selectionMode}
          onClick={onToggleSelectionMode}
        >
          {selectionMode ? (
            <X data-icon="inline-start" />
          ) : (
            <Check data-icon="inline-start" />
          )}
          {selectionMode ? "Cancelar selección" : "Seleccionar"}
        </Button>
        {selectionMode ? (
          <Button
            type="button"
            size="sm"
            onClick={onVerifySelection}
            disabled={selectedCount === 0}
          >
            <CheckCircle2 data-icon="inline-start" /> Verificar
            {selectedCount ? ` (${selectedCount})` : " selección"}
          </Button>
        ) : null}
      </div>
    </div>
  )
}
