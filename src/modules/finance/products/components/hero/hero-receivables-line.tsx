"use client"

import { GlossaryHelpButton } from "@/src/modules/help"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"

type HeroReceivablesLineProps = {
  value: string
  display: FinanceMoneyDisplay
  className?: string
}

export function HeroReceivablesLine({
  value,
  display,
  className,
}: HeroReceivablesLineProps) {
  return (
    <span
      className={
        className ??
        "flex items-center gap-1 px-2 text-xs text-muted-foreground"
      }
    >
      Por cobrar
      <span className="tabular-nums">
        <Money value={value} display={display} />
      </span>
      <GlossaryHelpButton slug="por-cobrar" />
    </span>
  )
}
