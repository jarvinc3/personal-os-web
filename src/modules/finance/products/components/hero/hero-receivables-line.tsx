"use client"

import { GlossaryHelpButton } from "@/src/modules/help"

type HeroReceivablesLineProps = {
  amount: string
  className?: string
}

export function HeroReceivablesLine({
  amount,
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
      <span className="tabular-nums">{amount}</span>
      <GlossaryHelpButton slug="por-cobrar" />
    </span>
  )
}
