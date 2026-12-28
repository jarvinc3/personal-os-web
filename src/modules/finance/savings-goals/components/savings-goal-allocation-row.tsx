"use client"

import { Money } from "@/src/modules/finance/shared/components/money"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceSavingsGoalContribution,
} from "@/src/modules/finance/shared/types/entities.types"
import { savingsGoalAllocationLabel } from "@/src/modules/finance/savings-goals/lib/savings-goal-allocation"
import { Button } from "@/src/shared/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { MoreVerticalIcon } from "lucide-react"

export type SavingsGoalAllocationMenu = {
  pending: boolean
  onOpen: (allocationId: string) => void
}

type SavingsGoalAllocationRowProps = {
  allocation: FinanceSavingsGoalContribution
  accounts: readonly FinanceAccount[]
  locale: string
  money: FinanceMoneyDisplay
  menu?: SavingsGoalAllocationMenu
}

function destinationAccountName(
  accounts: readonly FinanceAccount[],
  allocation: FinanceSavingsGoalContribution
): string | null {
  if (allocation.kind !== "WITHDRAWAL" || !allocation.destinationAccountId) {
    return null
  }
  return (
    accounts.find((account) => account.id === allocation.destinationAccountId)
      ?.name ?? null
  )
}

export function SavingsGoalAllocationRow({
  allocation,
  accounts,
  locale,
  money,
  menu,
}: SavingsGoalAllocationRowProps) {
  const label = savingsGoalAllocationLabel(allocation.kind)
  const detail = [
    label,
    formatCalendarDate(allocation.contributedAt, locale),
    destinationAccountName(accounts, allocation),
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <Item variant="plain" className="border-b border-border/60 last:border-b-0">
      <ItemContent>
        <ItemTitle>
          <Money value={allocation.amount} display={money} />
        </ItemTitle>
        {allocation.notes ? (
          <ItemDescription className="truncate text-xs">
            {allocation.notes}
          </ItemDescription>
        ) : null}
      </ItemContent>
      <ItemActions>
        <ItemValue className="max-w-[45vw] truncate text-xs md:max-w-[18rem] md:text-right">
          {detail}
        </ItemValue>
        {menu ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Opciones del aporte"
            disabled={menu.pending}
            onClick={() => menu.onOpen(allocation.id)}
          >
            <MoreVerticalIcon className="size-4" />
          </Button>
        ) : null}
      </ItemActions>
    </Item>
  )
}
