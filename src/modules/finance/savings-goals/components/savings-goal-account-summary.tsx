"use client"

import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money"
import type {
  FinanceAccount,
  FinanceSavingsGoal,
} from "@/src/modules/finance/shared/types/entities"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { GlossaryHelpButton } from "@/src/modules/help"
import { PiggyBankIcon, WalletIcon } from "lucide-react"

type SavingsGoalAccountSummaryProps = {
  goal: FinanceSavingsGoal
  account: FinanceAccount | null
  display: FinanceMoneyDisplay
  money: FinanceMoneyDisplay
}

/** Account and earmarked amount of the savings goal. */
export function SavingsGoalAccountSummary({
  goal,
  account,
  display,
  money,
}: SavingsGoalAccountSummaryProps) {
  return (
    <div className="mx-4 mt-3">
      <SummarySection
        title="Cuenta"
        icon={WalletIcon}
        subtitle="Donde queda apartado el dinero de la meta"
        right={<GlossaryHelpButton slug="apartado" />}
      >
        {account ? (
          <AccountProductRow
            account={account}
            display={display}
            variant="compact"
          />
        ) : (
          <Item variant="plain" className={"border-b border-border/60"}>
            <ItemMedia variant="icon">
              <WalletIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{"Cuenta asociada"}</ItemTitle>
            </ItemContent>
            <ItemActions>
              <span className="text-sm font-semibold tabular-nums">
                {"Sin cuenta"}
              </span>
            </ItemActions>
          </Item>
        )}
        <Item variant="plain">
          <ItemMedia variant="icon">
            <PiggyBankIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{"Apartado"}</ItemTitle>
            <ItemDescription className="truncate text-xs">
              {"Reservado para la meta; sigue dentro del saldo de la cuenta."}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <span className="text-sm font-semibold tabular-nums">
              {formatFinanceMoney(goal.currentAmount, money)}
            </span>
          </ItemActions>
        </Item>
      </SummarySection>
    </div>
  )
}
