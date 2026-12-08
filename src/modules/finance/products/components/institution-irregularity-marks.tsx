"use client"

import type { InstitutionCardModel } from "@/src/modules/finance/products/lib/institution-card"

type InstitutionIrregularityMarksProps = {
  irregularities: InstitutionCardModel["irregularities"]
}

export function InstitutionIrregularityMarks({
  irregularities,
}: InstitutionIrregularityMarksProps) {
  if (!irregularities.drift && !irregularities.reconciliation) {
    return null
  }
  return (
    <span className="flex items-center gap-1">
      {irregularities.drift ? (
        <span
          className="size-2 rounded-full bg-destructive ring-2 ring-white/60"
          title="Descuadre"
        />
      ) : null}
      {irregularities.reconciliation ? (
        <span
          className="size-2 rounded-full bg-warning ring-2 ring-white/60"
          title="Sin conciliar"
        />
      ) : null}
    </span>
  )
}
