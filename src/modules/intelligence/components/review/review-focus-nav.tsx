import { Button } from "@/src/shared/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"

type ReviewFocusNavProps = {
  position: number
  total: number
  onPrevious: () => void
  onNext: () => void
}

/** Posición en la cola y salto entre correos, encima del formulario. */
export function ReviewFocusNav({
  position,
  total,
  onPrevious,
  onNext,
}: ReviewFocusNavProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-muted-foreground">
        {total === 0
          ? "Sin pendientes"
          : `${Math.min(position + 1, total)} de ${total} pendientes`}
      </span>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          aria-label="Correo anterior"
          onClick={onPrevious}
          disabled={position === 0}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          aria-label="Correo siguiente"
          onClick={onNext}
          disabled={position + 1 >= total}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
