"use client"

import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type {
  FinanceAccount,
  FinanceInstitution,
  FinanceLoan,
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
import { HandCoinsIcon, LandmarkIcon, WalletIcon } from "lucide-react"

type LoanDetailSummaryProps = {
  loan: FinanceLoan
  institution: FinanceInstitution | null
  paymentAccount: FinanceAccount | null
  disbursementAccount: FinanceAccount | null
  money: FinanceMoneyDisplay
}

/** Lender, payment account and disbursement account of the loan. */
export function LoanDetailSummary({
  loan,
  institution,
  paymentAccount,
  disbursementAccount,
  money,
}: LoanDetailSummaryProps) {
  return (
    <div className="mx-4 mt-3">
      <SummarySection title="Préstamo" icon={LandmarkIcon}>
        <Item variant="plain" className={"border-b border-border/60"}>
          <ItemMedia variant="icon">
            <LandmarkIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{"Prestamista"}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <span className="text-sm font-semibold tabular-nums">
              {institution?.name ?? loan.lenderName}
            </span>
          </ItemActions>
        </Item>
        {paymentAccount ? (
          <AccountProductRow
            account={paymentAccount}
            display={money}
            variant="compact"
          />
        ) : (
          <Item variant="plain" className={"border-b border-border/60"}>
            <ItemMedia variant="icon">
              <WalletIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{"Se paga desde"}</ItemTitle>
            </ItemContent>
            <ItemActions>
              <span className="text-sm font-semibold tabular-nums">
                {loan.account?.name ?? "Sin cuenta de pago"}
              </span>
            </ItemActions>
          </Item>
        )}
        {disbursementAccount ? (
          <AccountProductRow
            account={disbursementAccount}
            display={money}
            variant="compact"
          />
        ) : (
          <Item variant="plain">
            <ItemMedia variant="icon">
              <HandCoinsIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{"Desembolso"}</ItemTitle>
              <ItemDescription className="truncate text-xs">
                {loan.disbursementAccount
                  ? undefined
                  : "El dinero no entró a ninguna cuenta, así que la deuda resta del patrimonio sin un saldo que la compense."}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <span className="text-sm font-semibold tabular-nums">
                {loan.disbursementAccount?.name ?? "Sin cuenta"}
              </span>
            </ItemActions>
          </Item>
        )}
      </SummarySection>
    </div>
  )
}
