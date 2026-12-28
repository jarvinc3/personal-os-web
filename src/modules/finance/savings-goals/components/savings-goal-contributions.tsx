"use client"

import {
  BanknoteIcon,
  PiggyBankIcon,
  PlusIcon,
  TrendingUpIcon,
} from "lucide-react"

import {
  SavingsGoalAllocationHistory,
  type SavingsGoalAllocationListState,
} from "@/src/modules/finance/savings-goals/components/savings-goal-allocation-history"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceSavingsGoalMode,
} from "@/src/modules/finance/shared/types/entities.types"
import { Button } from "@/src/shared/components/ui/button"

type SavingsGoalContributionsProps = {
  mode: FinanceSavingsGoalMode
  money: FinanceMoneyDisplay
  locale: string
  accounts: readonly FinanceAccount[]
  contributions: SavingsGoalAllocationListState
  onAddContribution: () => void
  onWithdraw: () => void
  onOpenContributionMenu: (contributionId: string) => void
  menuPending: boolean
}

export function SavingsGoalContributions({
  mode,
  money,
  locale,
  accounts,
  contributions,
  onAddContribution,
  onWithdraw,
  onOpenContributionMenu,
  menuPending,
}: SavingsGoalContributionsProps) {
  if (mode === "DEDICATED") {
    return (
      <div className="mx-4 flex flex-col gap-3 rounded-3xl bg-background">
        <p className="rounded-2xl border border-border bg-card px-3 py-3 text-sm text-muted-foreground">
          El avance sigue el saldo de la cuenta. Para mover dinero, usa una
          transferencia o un movimiento.
        </p>
        <SavingsGoalAllocationHistory
          allocations={contributions}
          money={money}
          locale={locale}
          accounts={accounts}
          empty={{
            icon: TrendingUpIcon,
            title: "Sin rendimientos ni pérdidas",
            description:
              "Los ajustes de saldo que marques como rendimiento o pérdida de la cuenta aparecen aquí.",
          }}
        />
      </div>
    )
  }

  return (
    <div className="mx-4 flex flex-col gap-3 rounded-3xl bg-background">
      <div className="flex gap-2">
        <Button className="flex-1" onClick={onAddContribution}>
          <PlusIcon />
          Agregar aporte
        </Button>
        <Button variant="outline" className="flex-1" onClick={onWithdraw}>
          <BanknoteIcon />
          Retirar
        </Button>
      </div>

      <SavingsGoalAllocationHistory
        allocations={contributions}
        money={money}
        locale={locale}
        accounts={accounts}
        empty={{
          icon: PiggyBankIcon,
          title: "Sin aportes",
          description:
            "Registra el primero para que el avance deje de ser un número escrito a mano.",
        }}
        menu={{
          pending: menuPending,
          onOpen: onOpenContributionMenu,
        }}
      />
    </div>
  )
}
