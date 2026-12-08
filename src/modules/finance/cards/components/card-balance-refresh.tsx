"use client"

import { RefreshCwIcon, WalletIcon } from "lucide-react"

import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"
import { Button } from "@/src/shared/components/ui/button"
import { SummarySection } from "@/src/shared/components/data-display/summary"

type CardBalanceRefreshProps = {
  card: FinanceCard
  onUpdateBalance: (card: FinanceCard) => void
}

export function CardBalanceRefresh({
  card,
  onUpdateBalance,
}: CardBalanceRefreshProps) {
  return (
    <SummarySection title="Saldo" icon={WalletIcon}>
      <Button
        type="button"
        variant="outline"
        onClick={() => onUpdateBalance(card)}
      >
        <RefreshCwIcon className="size-4 shrink-0" />
        Actualizar saldo
      </Button>
    </SummarySection>
  )
}
