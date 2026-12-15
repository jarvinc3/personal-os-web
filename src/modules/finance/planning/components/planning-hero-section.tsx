"use client"

import { Fragment } from "react"

import { FinancePlanningHero } from "@/src/modules/finance/planning/components/planning-hero"
import {
  planningTabItem,
  planningTabLabel,
  type PlanningTab,
} from "@/src/modules/finance/planning/lib/planning-tabs"
import { planningTabTotals } from "@/src/modules/finance/planning/lib/planning-totals"
import { Money } from "@/src/modules/finance/shared/components/money"
import { useBudgetStatus } from "@/src/modules/finance/shared/hooks/query/use-analytics"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useLoans } from "@/src/modules/finance/shared/hooks/instruments/use-loans"
import { useReceivables } from "@/src/modules/finance/shared/hooks/planning/use-receivables"
import { useSavingsGoals } from "@/src/modules/finance/shared/hooks/planning/use-savings-goals"
import {
  APP_ROUTES,
  financeTransactionNewHref,
} from "@/src/shared/constants/app-routes"

const PENDING_TOTAL = "…"
const UNAVAILABLE_TOTAL = "—"

type FinancePlanningHeroSectionProps = {
  activeTab: PlanningTab
}

export function FinancePlanningHeroSection({
  activeTab,
}: FinancePlanningHeroSectionProps) {
  const { isEnabled, config, formatLocale } = useFinanceEnabled()

  const savingsQuery = useSavingsGoals(isEnabled)
  const budgetStatusQuery = useBudgetStatus(isEnabled)
  const receivablesQuery = useReceivables(isEnabled)
  const loansQuery = useLoans(isEnabled)

  const display = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }
  const tabItem = planningTabItem(activeTab)
  const totalSource = {
    savings: savingsQuery,
    budgets: budgetStatusQuery,
    receivables: receivablesQuery,
    loans: loansQuery,
  }[activeTab]
  const totalAmount =
    totalSource.isPending && !totalSource.data ? (
      PENDING_TOTAL
    ) : totalSource.isError && !totalSource.data ? (
      UNAVAILABLE_TOTAL
    ) : (
      <>
        {planningTabTotals({
          tab: activeTab,
          input: {
            savings: savingsQuery.data ?? [],
            budgets: budgetStatusQuery.data ?? [],
            receivables: receivablesQuery.data ?? [],
            loans: loansQuery.data ?? [],
          },
          display,
        }).map((total, index) => (
          <Fragment key={total.currency}>
            {index > 0 ? " + " : null}
            <Money
              value={total.amount}
              display={{ ...display, currency: total.currency }}
            />
          </Fragment>
        ))}
      </>
    )

  return (
    <FinancePlanningHero
      tabLabel={planningTabLabel(activeTab)}
      tabIcon={tabItem.icon}
      tabColor={tabItem.color}
      totalAmount={totalAmount}
      sendHref={financeTransactionNewHref({ type: "DEBIT" })}
      receiveHref={financeTransactionNewHref({ type: "CREDIT" })}
      transferHref={APP_ROUTES.app.financeTransferNew}
    />
  )
}
