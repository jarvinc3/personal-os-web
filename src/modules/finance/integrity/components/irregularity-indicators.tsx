"use client"

import { CircleAlertIcon, ScaleIcon } from "lucide-react"

import { GlossaryHelpButton } from "@/src/modules/help"
import { Button } from "@/src/shared/components/ui/button"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

const INDICATOR_CLASS =
  "inline-flex items-center gap-1 rounded-full border border-border bg-card p-1"

type IrregularityIndicatorsProps = {
  driftCount: number
  pendingCount: number
  className?: string
  onOpenDrifts: () => void
  onOpenReconciliations: () => void
}

export function IrregularityIndicators({
  driftCount,
  pendingCount,
  className,
  onOpenDrifts,
  onOpenReconciliations,
}: IrregularityIndicatorsProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {driftCount > 0 ? (
        <div className={INDICATOR_CLASS}>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={cn(
              PRESSABLE_CLASS,
              "rounded-full text-destructive hover:text-destructive"
            )}
            onClick={onOpenDrifts}
          >
            <CircleAlertIcon className="size-4" aria-hidden />
            Descuadres ({driftCount})
          </Button>
          <GlossaryHelpButton slug="descuadre" label="Qué es un descuadre" />
        </div>
      ) : null}

      {pendingCount > 0 ? (
        <div className={INDICATOR_CLASS}>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={cn(
              PRESSABLE_CLASS,
              "rounded-full text-warning hover:text-warning"
            )}
            onClick={onOpenReconciliations}
          >
            <ScaleIcon className="size-4" aria-hidden />
            Sin conciliar ({pendingCount})
          </Button>
          <GlossaryHelpButton
            slug="sin-conciliar"
            label="Qué significa sin conciliar"
          />
        </div>
      ) : null}
    </div>
  )
}
