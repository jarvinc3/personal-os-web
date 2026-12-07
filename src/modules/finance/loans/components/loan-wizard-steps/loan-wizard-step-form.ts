import type { FieldErrors, Control } from "react-hook-form"

import type { LoanWizardValues } from "@/src/modules/finance/loans/lib/loan-form"

export type LoanWizardStepForm = {
  control: Control<LoanWizardValues>
  errors: FieldErrors<LoanWizardValues>
}
