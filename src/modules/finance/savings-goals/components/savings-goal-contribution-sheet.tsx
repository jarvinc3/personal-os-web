"use client"

import { Controller } from "react-hook-form"
import { PiggyBankIcon } from "lucide-react"

import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import { splitLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import { ContributionAmountHints } from "@/src/modules/finance/savings-goals/components/contribution-amount-hints"
import { ContributionFields } from "@/src/modules/finance/savings-goals/components/contribution-fields"
import { ContributionQuickAmounts } from "@/src/modules/finance/savings-goals/components/contribution-quick-amounts"
import { ContributionSubmitFooter } from "@/src/modules/finance/savings-goals/components/contribution-submit-footer"
import {
  useSavingsGoalContribution,
  type SavingsGoalAllocationMode,
} from "@/src/modules/finance/savings-goals/hooks/use-savings-goal-contribution"
import { SheetHelpAction } from "@/src/modules/help"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"

type SavingsGoalContributionSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  goalId: string | null
  goalName?: string
  currency?: string
  targetAmount?: string
  currentAmount?: string
  targetDate?: string | null
  /** Account that holds the goal; it is the default origin of the money. */
  goalAccountId?: string | null
  mode?: SavingsGoalAllocationMode
  pending?: boolean
}

export function SavingsGoalContributionSheet({
  open,
  onOpenChange,
  goalId,
  goalName,
  currency,
  targetAmount,
  currentAmount,
  targetDate,
  goalAccountId,
  mode = "CONTRIBUTION",
  pending = false,
}: SavingsGoalContributionSheetProps) {
  const state = useSavingsGoalContribution({
    open,
    onOpenChange,
    goalId,
    goalName,
    currency,
    targetAmount,
    currentAmount,
    targetDate,
    goalAccountId,
    mode,
  })

  return (
    <>
      <Drawer open={open} onOpenChange={state.requestOpenChange}>
        <DrawerContent>
          <SheetHeader
            title={state.isWithdrawal ? "Retirar dinero" : "Registrar aporte"}
            description={
              state.isWithdrawal
                ? goalName
                  ? `El dinero sale de la cuenta de ${goalName}.`
                  : "El dinero sale de la cuenta de la meta."
                : goalName
                  ? `Se suma al avance de ${goalName}.`
                  : "Se suma al avance de la meta."
            }
            pending={pending}
            actions={
              <SheetHelpAction
                sheetKey={
                  state.isWithdrawal
                    ? FINANCE_SHEET_KEYS.savingsWithdrawal
                    : FINANCE_SHEET_KEYS.savingsContribution
                }
              />
            }
          />
          <SheetBody pending={pending}>
            <SummarySection
              title={state.isWithdrawal ? "Retiro" : "Aporte"}
              icon={PiggyBankIcon}
            >
              <Controller
                control={state.control}
                name="amount"
                render={({ field }) => (
                  <FinanceMoneyField
                    calculatorKey="savings-contribution-amount"
                    label="Monto"
                    amount={field.value}
                    onAmountChange={field.onChange}
                    onAmountCommit={(next) => {
                      field.onChange(next)
                      void state.trigger("amount")
                    }}
                    onAmountBlur={field.onBlur}
                    amountError={state.errors.amount?.message}
                    currency={state.goalCurrency}
                  />
                )}
              />
              <ContributionAmountHints state={state} />
              <ContributionQuickAmounts state={state} />
              <ContributionFields state={state} />
            </SummarySection>
          </SheetBody>
          {!pending ? (
            <ContributionSubmitFooter
              isWithdrawal={state.isWithdrawal}
              isSubmitting={state.isSubmitting}
              isBlocked={state.exceedsFreeBalance}
              onCancel={() => state.requestOpenChange(false)}
              onSubmit={state.onSubmit}
            />
          ) : null}
        </DrawerContent>
        <DestinationPickerSheet
          open={state.picker === "account"}
          onOpenChange={state.closeHandlerFor("account")}
          institutions={state.institutions}
          accounts={state.activeAccounts}
          cards={[]}
          display={state.display}
          accountsOnly
          onSelect={(next) =>
            state.selectAccount(splitLedgerTarget(next).accountId ?? "")
          }
        />
        {state.discardChangesDialog}
      </Drawer>
    </>
  )
}
