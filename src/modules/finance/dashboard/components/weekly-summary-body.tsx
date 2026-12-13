import type { WeeklySummary } from "@/src/modules/finance/dashboard/hooks/use-weekly-summary"
import { CardProductRow } from "@/src/modules/finance/shared/components/product-rows/card-product-row"
import { LoanProgressCard } from "@/src/modules/finance/loans"
import { BudgetCard } from "@/src/modules/finance/budgets"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
} from "@/src/modules/finance/shared/types/entities.types"
import type {
  FinanceBudget,
  FinanceLoan,
} from "@/src/modules/finance/shared/types/entities.types"
import { WeeklySummaryCategories } from "@/src/modules/finance/dashboard/components/weekly-summary-categories"
import { WeeklySummaryFallbackRow } from "@/src/modules/finance/dashboard/components/weekly-summary-fallback-row"
import { WeeklySummaryTotals } from "@/src/modules/finance/dashboard/components/weekly-summary-totals"
import { formatDayMonth } from "@/src/shared/lib/format/date-format"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"

type WeeklySummaryBodyProps = {
  summary: WeeklySummary
  display: FinanceMoneyDisplay
  cards: readonly FinanceCard[]
  accounts: readonly FinanceAccount[]
  loans: readonly FinanceLoan[]
  budgets: readonly FinanceBudget[]
}

function formatShortDate(value: string, locale: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  return formatDayMonth(date, locale)
}

/** Resumen semanal ya cargado: totales, categorías y lo que vence esta semana. */
export function WeeklySummaryBody({
  summary,
  display,
  cards,
  accounts,
  loans,
  budgets,
}: WeeklySummaryBodyProps) {
  return (
    <>
      <WeeklySummaryTotals
        expenses={summary.expenses}
        averageExpenses={summary.averageExpenses}
        display={display}
      />

      {summary.topCategories.length > 0 ? (
        <WeeklySummaryCategories
          categories={summary.topCategories}
          display={display}
        />
      ) : null}

      {summary.budgetsAtRisk.map((risk) => {
        const budget = budgets.find((item) => item.id === risk.id)
        if (!budget) {
          return (
            <WeeklySummaryFallbackRow
              key={risk.id}
              title={risk.name}
              detail={`${Math.round(risk.pctUsed)}% del presupuesto`}
              amount={formatFinanceMoney(risk.limit, display)}
            />
          )
        }
        return (
          <BudgetCard
            key={risk.id}
            budget={budget}
            display={display}
            variant="compact"
          />
        )
      })}

      {summary.upcomingInstallments.map((installment) => {
        const loan = loans.find((item) => item.id === installment.loanId)
        if (!loan) {
          return (
            <WeeklySummaryFallbackRow
              key={installment.loanId}
              title={installment.lenderName}
              detail={`Cuota · ${formatShortDate(installment.dueDate, display.locale)}`}
              amount={formatFinanceMoney(installment.amount, display)}
            />
          )
        }
        return (
          <LoanProgressCard
            key={installment.loanId}
            loan={loan}
            display={display}
            variant="compact"
          />
        )
      })}

      {summary.cardDueDates.map((dueCard) => {
        const card = cards.find((item) => item.id === dueCard.cardId)
        if (!card) {
          return (
            <WeeklySummaryFallbackRow
              key={dueCard.cardId}
              title={dueCard.name}
              detail={`Vence el día ${dueCard.dueDay}`}
              amount={dueCard.lastFour ? `…${dueCard.lastFour}` : undefined}
            />
          )
        }
        return (
          <CardProductRow
            key={dueCard.cardId}
            card={card}
            accounts={accounts}
            display={display}
            variant="compact"
            trailingNote={`Vence el día ${dueCard.dueDay}`}
          />
        )
      })}

      {summary.pendingEmails > 0 ? (
        <Item variant="plain" className={"border-b border-border/60"}>
          <ItemContent>
            <ItemTitle>{"Correos por revisar"}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <ItemValue className="text-xs">
              {"Movimientos de banco sin confirmar"}
            </ItemValue>
            <span className="text-sm font-semibold tabular-nums">
              {String(summary.pendingEmails)}
            </span>
          </ItemActions>
        </Item>
      ) : null}
    </>
  )
}
