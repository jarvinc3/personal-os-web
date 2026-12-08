"use client"

import type { InstitutionCardModel } from "@/src/modules/finance/products/lib/institution-card"

type InstitutionCompactBalanceProps = {
  card: InstitutionCardModel
}

export function InstitutionCompactBalance({
  card,
}: InstitutionCompactBalanceProps) {
  const [first] = card.balanceLines
  if (!first) {
    return (
      <span className="shrink-0 text-right font-mono text-sm font-semibold text-white tabular-nums">
        {card.balanceAmount}
      </span>
    )
  }

  const extra = card.balanceLines.length - 1
  return (
    <span className="flex shrink-0 items-baseline gap-1 text-sm font-semibold text-white tabular-nums">
      <span className="text-[10px] font-medium text-white/60">
        {first.currency}
      </span>
      <span className="font-mono">{first.amount}</span>
      {extra > 0 ? (
        <span className="text-[10px] font-medium text-white/60">+{extra}</span>
      ) : null}
    </span>
  )
}
