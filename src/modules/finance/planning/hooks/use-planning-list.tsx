"use client"

import { UsersIcon, XIcon } from "lucide-react"
import { usePathname } from "next/navigation"

import { financeSectionTitle } from "@/src/modules/finance/shared/constants/nav"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { usePlanningQueries } from "@/src/modules/finance/planning/hooks/use-planning-queries"
import { usePlanningSheets } from "@/src/modules/finance/planning/hooks/use-planning-sheets"
import { usePlanningShareSelection } from "@/src/modules/finance/planning/hooks/use-planning-share-selection"
import { SHARE_ALL_LABEL } from "@/src/modules/finance/planning/lib/receivable-share-mode"
import {
  isPlanningTab,
  type PlanningTab,
} from "@/src/modules/finance/planning/lib/planning-tabs"
import { debtorFirstName } from "@/src/modules/finance/receivables"
import { usePendingNavigation } from "@/src/shared/components/shell/navigation-pending"
import { selectionCountLabel } from "@/src/shared/components/shell/selection-action-bar"
import { Button } from "@/src/shared/components/ui/button"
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

  usePageHeader(
    share.shareMode.active
      ? {
          variant: "secondary",
          title: selectionCountLabel(share.selectedForShare.length),
          onBack: exitShareMode,
          backIcon: XIcon,
          backLabel: "Salir de la selección",
          actions: share.shareDebtor ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={share.selectAllOfShareDebtor}
            >
              <UsersIcon className="size-4 shrink-0" aria-hidden="true" />
              {SHARE_ALL_LABEL} {debtorFirstName(share.shareDebtor)}
            </Button>
          ) : null,
        }
      : { title: financeSectionTitle(pathname) ?? "Finanzas" },
    [
      share.shareMode.active,
      share.selectedForShare.length,
      share.shareDebtor,
      sheets.openShareSheet,
      pathname,
    ]
  )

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
    tabsBehavior,
    isNewLoanPending,
    navigateToNewLoan,
    openCreate,
  }
}

export type PlanningListState = ReturnType<typeof usePlanningList>
