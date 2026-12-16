"use client"

import { usePlanningList } from "@/src/modules/finance/planning/hooks/use-planning-list"
import { usePlanningRowActions } from "@/src/modules/finance/planning/hooks/use-planning-row-actions"
import { PlanningCreateFab } from "@/src/modules/finance/planning/components/planning-create-fab"
import { PlanningRowOverlays } from "@/src/modules/finance/planning/components/planning-row-overlays"
import { PlanningTabsList } from "@/src/modules/finance/planning/components/planning-tabs-list"
import { PlanningTabsPanels } from "@/src/modules/finance/planning/components/planning-tabs-panels"
import type { PlanningTab } from "@/src/modules/finance/planning/lib/planning-tabs"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  ReceivableSheet,
  ReceivableShareSheet,
} from "@/src/modules/finance/receivables"
import { SavingsGoalSheet } from "@/src/modules/finance/savings-goals"
import { Money } from "@/src/modules/finance/shared/components/money"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import {
  SelectionActionBar,
  type SelectionAction,
  type SelectionDetail,
} from "@/src/shared/components/shell/selection-action-bar"
import { Tabs } from "@/src/shared/components/ui/tabs"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { Share2Icon } from "lucide-react"

function sharePendingDetail(
  totals: readonly { currency: string; pending: number }[],
  display: FinanceMoneyDisplay
): SelectionDetail {
  return {
    label: "Pendiente",
    value:
      totals.length === 0
        ? "—"
        : totals.map((total, index) => (
            <span key={total.currency}>
              {index > 0 ? " + " : null}
              <Money
                value={total.pending}
                display={{ ...display, currency: total.currency }}
              />
            </span>
          )),
  }
}

type FinancePlanningListProps = {
  enabled: boolean
  display: FinanceMoneyDisplay
  defaultCurrency: string
  tab: PlanningTab
  onTabChange: (tab: PlanningTab) => void
}

export function FinancePlanningList({
  enabled,
  display,
  defaultCurrency,
  tab,
  onTabChange,
}: FinancePlanningListProps) {
  const planning = usePlanningList({ enabled, display, tab, onTabChange })
  const rowActions = usePlanningRowActions({ sheets: planning.sheets })
  const share = planning.share
  const shareSelectedCount = share.selectedForShare.length
  const shareAction: SelectionAction = {
    id: "share",
    label: "Compartir",
    icon: Share2Icon,
    disabled: shareSelectedCount === 0,
    onSelect: () => planning.sheets.setOpenShareSheet(true),
  }

  return (
    <>
      {planning.queries.errorMessage ? (
        <ErrorState
          message={planning.queries.errorMessage}
          onRetry={planning.queries.retry}
          isRetrying={planning.queries.isRetrying}
        />
      ) : null}
      {/* Con la barra de selección fija, la lista deja espacio para que no tape la última fila. */}
      <Tabs
        {...planning.tabsBehavior}
        className={
          share.shareMode.active
            ? "w-full gap-6 pb-32 md:pb-24"
            : "w-full gap-6"
        }
      >
        <PlanningTabsList tab={tab} />
        <PlanningTabsPanels
          enabled={enabled}
          display={display}
          savings={planning.queries.savings}
          savingsPending={planning.queries.savingsPending}
          loans={planning.queries.loans}
          loansPending={planning.queries.loansPending}
          creatingLoan={planning.isNewLoanPending}
          institutions={planning.queries.institutions}
          receivables={planning.queries.listedReceivables}
          receivablesPending={planning.queries.receivablesPending}
          share={share.shareMode}
          shareDebtor={share.shareDebtor}
          onCreateSavings={() =>
            planning.sheets.setOpenSavingsSheet(true, null)
          }
          onCreateReceivable={() =>
            planning.sheets.setOpenReceivableSheet(true, null)
          }
          onCreateLoan={() =>
            planning.navigateToNewLoan(APP_ROUTES.app.financeLoanNew)
          }
          savingsOptions={rowActions.goalOptions}
          receivableOptions={rowActions.receivableOptions}
          loanOptions={rowActions.loanOptions}
        />
      </Tabs>

      {share.shareMode.active ? null : (
        <PlanningCreateFab
          enabled={enabled}
          hasExpenseCategories={planning.queries.hasExpenseCategories}
          loanPending={planning.isNewLoanPending}
          onOpenCreate={planning.openCreate}
        />
      )}

      {share.shareMode.active ? (
        <SelectionActionBar
          selection={{
            count: shareSelectedCount,
            detail: sharePendingDetail(share.sharePendingTotals, display),
          }}
          actions={[shareAction]}
          onClear={() => share.shareMode.exit()}
        />
      ) : null}

      <SavingsGoalSheet
        open={planning.sheets.openSavingsSheet}
        onOpenChange={planning.sheets.setOpenSavingsSheet}
        pending={
          Boolean(planning.sheets.savingsSheetId) &&
          !planning.sheets.editingGoal
        }
        goal={planning.sheets.editingGoal}
        defaultCurrency={defaultCurrency}
      />

      <ReceivableSheet
        open={planning.sheets.openReceivableSheet}
        onOpenChange={planning.sheets.setOpenReceivableSheet}
        pending={
          Boolean(planning.sheets.receivableSheetId) &&
          !planning.sheets.editingReceivable
        }
        receivable={planning.sheets.editingReceivable}
        defaultCurrency={defaultCurrency}
      />

      <ReceivableShareSheet
        key={share.shareDebtor ?? "sin-deudor"}
        open={planning.sheets.openShareSheet}
        onOpenChange={planning.sheets.setOpenShareSheet}
        receivables={share.selectedForShare}
        display={display}
      />

      <PlanningRowOverlays sheets={planning.sheets} rowActions={rowActions} />
    </>
  )
}
