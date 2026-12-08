"use client"

import { LoanWizardCalculatingStep } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-calculating-step"
import { LoanWizardDetailsStep } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-details-step"
import { LoanWizardInstitutionStep } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-institution-step"
import { LoanWizardProgress } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-progress"
import { LoanWizardReviewStep } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-review-step"
import { LoanWizardWhoStep } from "@/src/modules/finance/loans/components/loan-wizard-steps/loan-wizard-who-step"
import { LoanWizardFooter } from "@/src/modules/finance/loans/components/loan-wizard-footer"
import { LoanWizardPickers } from "@/src/modules/finance/loans/components/loan-wizard-pickers"
import { useLoanWizardForm } from "@/src/modules/finance/loans/hooks/use-loan-wizard-form"
import { useLoanWizardSteps } from "@/src/modules/finance/loans/hooks/use-loan-wizard-steps"
import type { LoanWizardValues } from "@/src/modules/finance/loans/lib/loan-form"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { usePicker } from "@/src/shared/hooks/use-picker"

type LoanWizardProps = {
  defaultCurrency: string
  defaultInstitutionId?: string
  prefill?: Partial<LoanWizardValues>
  display: FinanceMoneyDisplay
  onDone: () => void
}

export function LoanWizard({
  defaultCurrency,
  defaultInstitutionId = CATALOG_NONE,
  prefill = {},
  display,
  onDone,
}: LoanWizardProps) {
  const form = useLoanWizardForm({
    defaultCurrency,
    defaultInstitutionId,
    prefill,
    onDone,
  })
  const whoReady =
    form.who === "PERSON"
      ? (form.values?.lenderName ?? "").trim().length > 0
      : true
  const institutionReady =
    form.who === "PERSON" ||
    (form.values?.institutionId ?? CATALOG_NONE) !== CATALOG_NONE
  const steps = useLoanWizardSteps({
    who: form.who,
    whoReady,
    institutionReady,
    detailsReady: form.plan !== null,
    validate: form.trigger,
  })
  const { picker, openPicker, closeHandlerFor } = usePicker<
    "none" | "institution" | "account" | "disbursement" | "currency"
  >("none")
  const activeAccounts = form.accounts.filter((account) => account.isActive)
  const currency = form.values?.currency ?? defaultCurrency

  return (
    <>
      <div className="flex flex-col gap-4 pb-4">
        <LoanWizardProgress
          stepIndex={steps.stepIndex}
          totalSteps={steps.totalSteps}
          showBack={steps.step !== "who" && steps.step !== "calculating"}
          onBack={steps.goBack}
        />

        {steps.step === "who" ? (
          <LoanWizardWhoStep
            control={form.control}
            errors={form.errors}
            values={form.values}
            onSelectWho={(next) =>
              form.setValue("who", next, { shouldValidate: true })
            }
          />
        ) : null}

        {steps.step === "institution" ? (
          <LoanWizardInstitutionStep
            selectedInstitution={form.selectedInstitution}
            error={form.errors.institutionId?.message}
            onPick={() => openPicker("institution")}
          />
        ) : null}

        {steps.step === "details" ? (
          <LoanWizardDetailsStep
            control={form.control}
            errors={form.errors}
            trigger={form.trigger}
            values={form.values}
            accounts={activeAccounts}
            display={display}
            onPickCurrency={() => openPicker("currency")}
            onPickAccount={() => openPicker("account")}
            onPickDisbursement={() => openPicker("disbursement")}
          />
        ) : null}

        {steps.step === "calculating" ? <LoanWizardCalculatingStep /> : null}

        {steps.step === "review" && form.plan ? (
          <LoanWizardReviewStep
            control={form.control}
            errors={form.errors}
            values={form.values}
            plan={form.plan}
            display={display}
          />
        ) : null}
      </div>

      <LoanWizardFooter
        step={steps.step}
        continueDisabled={steps.continueDisabled}
        isPending={form.isPending}
        onNext={steps.goNext}
        onBack={steps.goBack}
        onSubmit={() => void form.submit()}
      />

      <LoanWizardPickers
        picker={picker}
        closeHandlerFor={closeHandlerFor}
        setValue={form.setValue}
        institutions={form.institutions}
        accounts={activeAccounts}
        values={form.values}
        defaultCurrency={defaultCurrency}
        currency={currency}
        display={display}
      />
    </>
  )
}
