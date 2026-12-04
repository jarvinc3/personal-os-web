"use client"

import { CardVisual } from "@/src/modules/finance/cards/components/card-visual"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type { FinanceCard } from "@/src/modules/finance/shared/types/entities"

type CardDetailHeroProps = {
  card: FinanceCard
  balances: Parameters<typeof CardVisual>[0]["balances"]
  money: FinanceMoneyDisplay
}

/** Brand surface with the card visual of the card detail. */
export function CardDetailHero({ card, balances, money }: CardDetailHeroProps) {
  return (
    <div className="-mx-4 -mt-4 overflow-hidden md:-mx-6">
      <div
        className="rounded-b-3xl p-4 md:p-6"
        style={{ background: card.color ?? "#18181b" }}
      >
        <CardVisual card={card} balances={balances} display={money} />
      </div>
    </div>
  )
}
