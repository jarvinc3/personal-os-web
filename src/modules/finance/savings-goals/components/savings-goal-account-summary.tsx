"use client"

import { Money } from "@/src/modules/finance/shared/components/money"
import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows/account-product-row"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceSavingsGoal,
} from "@/src/modules/finance/shared/types/entities.types"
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

export function SavingsGoalAccountSummary({
  goal,
  account,
  display,
  money,
}: SavingsGoalAccountSummaryProps) {
  const isDedicated = goal.mode === "DEDICATED"
  return (
    <div className="mx-4 mt-3">
      <SummarySection
        title="Cuenta"
        icon={WalletIcon}
        subtitle={
          isDedicated
            ? "Cuenta dedicada a esta meta"
            : "Donde queda apartado el dinero de la meta"
        }
        right={isDedicated ? undefined : <GlossaryHelpButton slug="apartado" />}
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
            <ItemTitle>
              {isDedicated ? "Saldo de la cuenta" : "Apartado"}
            </ItemTitle>
            <ItemDescription className="truncate text-xs">
              {isDedicated
                ? "El avance de la meta sigue el saldo de esta cuenta."
                : "Reservado para la meta; sigue dentro del saldo de la cuenta."}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <span className="text-sm font-semibold tabular-nums">
              <Money value={goal.currentAmount} display={money} />
            </span>
          </ItemActions>
        </Item>
      </SummarySection>
    </div>
  )
}
