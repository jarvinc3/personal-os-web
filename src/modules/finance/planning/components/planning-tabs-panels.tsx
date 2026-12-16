"use client"

import { TabsContent } from "@/src/shared/components/ui/tabs"

import { FinanceBudgetsList } from "@/src/modules/finance/budgets"
import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceInstitution,
  FinanceLoan,
  FinanceReceivable,
  FinanceSavingsGoal,
} from "@/src/modules/finance/shared/types/entities.types"
import { PlanningLoansTab } from "@/src/modules/finance/planning/components/planning-loans-tab"
import { PlanningReceivablesTab } from "@/src/modules/finance/planning/components/planning-receivables-tab"
import { PlanningSavingsTab } from "@/src/modules/finance/planning/components/planning-savings-tab"
import type { useReceivableShareMode } from "@/src/modules/finance/planning/hooks/use-receivable-share-mode"

type PlanningTabsPanelsProps = {
  enabled: boolean
  display: FinanceMoneyDisplay
  savings: FinanceSavingsGoal[]
  savingsPending: boolean
  loans: FinanceLoan[]
  loansPending: boolean
  creatingLoan: boolean
  institutions: FinanceInstitution[]
  receivables: FinanceReceivable[]
  receivablesPending: boolean
  share: ReturnType<typeof useReceivableShareMode>
  shareDebtor: string | null
  onCreateSavings: () => void
  onCreateReceivable: () => void
  onCreateLoan: () => void
  savingsOptions: (goal: FinanceSavingsGoal) => readonly RecordOption[]
  receivableOptions: (receivable: FinanceReceivable) => readonly RecordOption[]
  loanOptions: (loan: FinanceLoan) => readonly RecordOption[]
}

export function PlanningTabsPanels({
  enabled,
  display,
  savings,
  savingsPending,
  loans,
  loansPending,
  creatingLoan,
  institutions,
  receivables,
  receivablesPending,
  share,
  shareDebtor,
  onCreateSavings,
  onCreateReceivable,
  onCreateLoan,
  savingsOptions,
  receivableOptions,
  loanOptions,
}: PlanningTabsPanelsProps) {
  return (
    <>
      <TabsContent value="savings" className="flex flex-col gap-2">
        <PlanningSavingsTab
          goals={savings}
          pending={savingsPending}
          display={display}
          onCreate={onCreateSavings}
          goalOptions={savingsOptions}
        />
      </TabsContent>

      <TabsContent value="budgets" keepMounted>
        <FinanceBudgetsList enabled={enabled} display={display} />
      </TabsContent>

      <TabsContent value="receivables" className="flex flex-col gap-2">
        <PlanningReceivablesTab
          receivables={receivables}
          pending={receivablesPending}
          display={display}
          share={share}
          shareDebtor={shareDebtor}
          onCreate={onCreateReceivable}
          receivableOptions={receivableOptions}
        />
      </TabsContent>

      <TabsContent value="loans" className="flex flex-col gap-2">
        <PlanningLoansTab
          loans={loans}
          institutions={institutions}
          pending={loansPending}
          creating={creatingLoan}
          display={display}
          onCreate={onCreateLoan}
          loanOptions={loanOptions}
        />
      </TabsContent>
    </>
  )
}
