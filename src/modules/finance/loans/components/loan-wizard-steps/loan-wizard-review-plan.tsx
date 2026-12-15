"use client"

import { format } from "date-fns"
import {
  ArrowDownCircleIcon,
  CalendarIcon,
  HashIcon,
  PercentIcon,
  SparklesIcon,
  WalletIcon,
} from "lucide-react"

import type { LoanWizardValues } from "@/src/modules/finance/loans/lib/loan-form"
import type { LoanPlan } from "@/src/modules/finance/loans/lib/loan-wizard"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"

export function LoanWizardReviewPlan({
  plan,
  values,
  money,
}: {
  plan: LoanPlan
  values: LoanWizardValues
  money: FinanceMoneyDisplay
}) {
  return (
    <SummarySection title="Revisa" icon={SparklesIcon}>
      <Item variant="plain" className={"border-b border-border/60"}>
        <ItemMedia variant="icon">
          <WalletIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{"Pendiente"}</ItemTitle>
        </ItemContent>
        <ItemActions>
          <span className="text-sm font-semibold tabular-nums">
            <Money value={plan.outstandingBalance} display={money} />
          </span>
        </ItemActions>
      </Item>
      <Item variant="plain" className={"border-b border-border/60"}>
        <ItemMedia variant="icon">
          <ArrowDownCircleIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{"Cuota"}</ItemTitle>
        </ItemContent>
        <ItemActions>
          <span className="text-sm font-semibold tabular-nums">
            <Money value={plan.installmentAmount} display={money} />
          </span>
        </ItemActions>
      </Item>
      {plan.lastInstallmentAmount !== plan.installmentAmount ? (
        <Item variant="plain" className={"border-b border-border/60"}>
          <ItemMedia variant="icon">
            <ArrowDownCircleIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{"Última cuota"}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <span className="text-sm font-semibold tabular-nums">
              <Money value={plan.lastInstallmentAmount} display={money} />
            </span>
          </ItemActions>
        </Item>
      ) : null}
      <Item variant="plain" className={"border-b border-border/60"}>
        <ItemMedia variant="icon">
          <HashIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{"Cuotas"}</ItemTitle>
        </ItemContent>
        <ItemActions>
          <span className="text-sm font-semibold tabular-nums">
            {`${plan.paidPeriods} / ${values.periods}`}
          </span>
        </ItemActions>
      </Item>
      <Item variant="plain" className={"border-b border-border/60"}>
        <ItemMedia variant="icon">
          <CalendarIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{"Próximo pago"}</ItemTitle>
        </ItemContent>
        <ItemActions>
          <span className="text-sm font-semibold tabular-nums">
            {format(plan.nextDueDate, "d MMM yyyy")}
          </span>
        </ItemActions>
      </Item>
      <Item variant="plain">
        <ItemMedia variant="icon">
          <PercentIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{"Intereses"}</ItemTitle>
        </ItemContent>
        <ItemActions>
          <span className="text-sm font-semibold tabular-nums">
            <Money value={plan.totalInterest} display={money} />
          </span>
        </ItemActions>
      </Item>
    </SummarySection>
  )
}
