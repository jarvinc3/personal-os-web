"use client"

import type { UseFormTrigger } from "react-hook-form"

import { LoanWizardAmountFields } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-amount-fields"
import { LoanWizardRouteFields } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-route-fields"
import { LoanWizardScheduleFields } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-schedule-fields"
import type { LoanWizardStepForm } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-step-form"
import type { LoanWizardValues } from "@/src/modules/finance/loans/lib/loan-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"

export function LoanWizardDetailsStep({
  control,
  errors,
  trigger,
  values,
  accounts,
  display,
  onPickCurrency,
  onPickAccount,
  onPickDisbursement,
}: LoanWizardStepForm & {
  trigger: UseFormTrigger<LoanWizardValues>
  values: LoanWizardValues
  accounts: readonly FinanceAccount[]
  display: FinanceMoneyDisplay
  onPickCurrency: () => void
  onPickAccount: () => void
  onPickDisbursement: () => void
}) {
  return (
    <>
      <LoanWizardAmountFields
        control={control}
        errors={errors}
        trigger={trigger}
        currency={values.currency}
        known={values.known ?? "RATE"}
        onPickCurrency={onPickCurrency}
      />
      <LoanWizardRouteFields
        control={control}
        errors={errors}
        accounts={accounts}
        display={display}
        currency={values.currency}
        onPickAccount={onPickAccount}
        onPickDisbursement={onPickDisbursement}
      />
      <LoanWizardScheduleFields
        control={control}
        errors={errors}
        currency={values.currency}
      />
    </>
  )
}
