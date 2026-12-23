"use client"

import { usePathname } from "next/navigation"

import { financeSectionTitle } from "@/src/modules/finance/shared/constants/nav"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { usePlanningQueries } from "@/src/modules/finance/planning/hooks/use-planning-queries"
import { usePlanningSheets } from "@/src/modules/finance/planning/hooks/use-planning-sheets"
import { usePlanningShareSelection } from "@/src/modules/finance/planning/hooks/use-planning-share-selection"
import {
  isPlanningTab,
  type PlanningTab,
} from "@/src/modules/finance/planning/lib/planning-tabs"
import { usePendingNavigation } from "@/src/shared/components/shell/navigation-pending"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { useTabsBehavior } from "@/src/shared/hooks/use-tabs-behavior"

type PlanningListInput = {
  enabled: boolean
  display: FinanceMoneyDisplay
  tab: PlanningTab
  onTabChange: (tab: PlanningTab) => void
}

export function usePlanningList({
  enabled,
  display,
  tab,
  onTabChange,
}: PlanningListInput) {
  const pathname = usePathname()
  const { navigate: navigateToNewLoan, isPending: isNewLoanPending } =
    usePendingNavigation()
  const queries = usePlanningQueries(enabled)
  const sheets = usePlanningSheets({
    savingsData: queries.savingsQuery.data,
    savingsPending: queries.savingsQuery.isPending,
    receivablesData: queries.receivablesQuery.data,
    receivablesPending: queries.receivablesQuery.isPending,
    loansData: queries.loansQuery.data,
    loansPending: queries.loansQuery.isPending,
  })
  const share = usePlanningShareSelection({
    displayedReceivables: queries.listedReceivables,
    display,
  })

  function exitShareMode() {
    sheets.setOpenShareSheet(false)
    share.shareMode.exit()
  }

  function changeTab(next: PlanningTab) {
    onTabChange(next)
    // The selection only exists in the Cobros tab, so leaving it drops the mode.
    if (share.shareMode.active && next !== "receivables") {
      exitShareMode()
    }
  }

  usePageHeader({ title: financeSectionTitle(pathname) ?? "Finanzas" }, [
    pathname,
  ])

  const tabsBehavior = useTabsBehavior({
    value: tab,
    onValueChange: (value) => {
      if (isPlanningTab(value)) {
        changeTab(value)
      }
    },
  })

  function openCreate(next: PlanningTab) {
    onTabChange(next)
    if (next === "savings") {
      sheets.setOpenSavingsSheet(true, null)
      return
    }
    if (next === "loans") {
      navigateToNewLoan(APP_ROUTES.app.financeLoanNew)
      return
    }
    if (next === "receivables") {
      sheets.setOpenReceivableSheet(true, null)
      return
    }
    sheets.setOpenBudgetSheet(true, null)
  }

  return {
    enabled,
    display,
    tab,
    queries,
    sheets,
    share,
    exitShareMode,
    tabsBehavior,
    isNewLoanPending,
    navigateToNewLoan,
    openCreate,
  }
}

export type PlanningListState = ReturnType<typeof usePlanningList>
