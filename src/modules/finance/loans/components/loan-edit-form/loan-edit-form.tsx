"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { SaveIcon } from "lucide-react"
import { useForm, useWatch } from "react-hook-form"

import { FormShell } from "@/src/shared/components/forms/form-shell"
import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import { FinanceCurrencyPickerSheet } from "@/src/modules/finance/shared/components/pickers/finance-currency-picker-sheet"
import { InstitutionPickerSheet } from "@/src/modules/finance/shared/components/pickers/institution-picker-sheet"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { useUpdateLoan } from "@/src/modules/finance/shared/hooks/instruments/use-loans"
import { rateFractionToPercent } from "@/src/modules/finance/shared/lib/catalog/interest-rate"
import { todayDateInput } from "@/src/modules/finance/shared/lib/ledger/ledger-form"
import { splitLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { formatPlanningDate } from "@/src/modules/finance/shared/lib/planning/planning-lists"
import type {
  FinanceAccount,
  FinanceInstitution,
  FinanceLoan,
} from "@/src/modules/finance/shared/types/entities.types"
import { LoanEditAmountFields } from "@/src/modules/finance/loans/components/loan-edit-form/loan-edit-amount-fields"
import { LoanEditCalendarFields } from "@/src/modules/finance/loans/components/loan-edit-form/loan-edit-calendar-fields"
import { LoanEditDetailsFields } from "@/src/modules/finance/loans/components/loan-edit-form/loan-edit-details-fields"
import { LoanEditIdentityFields } from "@/src/modules/finance/loans/components/loan-edit-form/loan-edit-identity-fields"
import { useLoanAccountSync } from "@/src/modules/finance/loans/hooks/use-loan-account-sync"
import { useLoanEditSubmit } from "@/src/modules/finance/loans/hooks/use-loan-edit-submit"
import {
  paymentAccountsFor,
  pickerInstitutionsFor,
} from "@/src/modules/finance/loans/lib/loan-account-options"
import {
  loanSchema,
  type LoanFormValues,
} from "@/src/modules/finance/loans/lib/loan-form"
import { usePicker } from "@/src/shared/hooks/use-picker"

function toFormValues(
  loan: FinanceLoan,
  defaultInstitutionId: string = CATALOG_NONE
): LoanFormValues {
  return {
    name: loan.name ?? "",
    lenderName: loan.lenderName,
    institutionId: loan.institutionId ?? defaultInstitutionId,
    accountId: loan.accountId ?? CATALOG_NONE,
    originalAmount: loan.originalAmount,
    currentBalance: loan.currentBalance,
    installmentAmount: loan.installmentAmount,
    installmentFreq: loan.installmentFreq,
    totalInstallments: String(loan.totalInstallments),
    paidInstallments: String(loan.paidInstallments),
    nextDueDate: formatPlanningDate(loan.nextDueDate) || todayDateInput(),
    interestRatePercent: rateFractionToPercent(loan.interestRate) ?? "",
    notes: loan.notes ?? "",
    currency: loan.currency,
  }
}

type LoanEditFormProps = {
  loan: FinanceLoan
  accounts: FinanceAccount[]
  institutions: FinanceInstitution[]
  defaultCurrency: string
  display: FinanceMoneyDisplay
  onDone: () => void
}

export function LoanEditForm({
  loan,
  accounts,
  institutions,
  defaultCurrency,
  display,
  onDone,
}: LoanEditFormProps) {
  const updateMutation = useUpdateLoan()
  const { submit, isPending } = useLoanEditSubmit({ loanId: loan.id, onDone })
  const {
    control,
    handleSubmit,
    setValue,
    trigger,
    formState: { errors, isDirty },
  } = useForm<LoanFormValues>({
    mode: "onTouched",
    resolver: zodResolver(loanSchema),
    defaultValues: toFormValues(loan),
  })

  const selectedInstitutionId = useWatch({ control, name: "institutionId" })
  const selectedAccountId = useWatch({ control, name: "accountId" })
  const currency = useWatch({ control, name: "currency" })
  const { picker, openPicker, closeHandlerFor } = usePicker<
    "none" | "currency" | "institution" | "account"
  >("none")
  const selectedInstitution =
    institutions.find((item) => item.id === selectedInstitutionId) ?? null
  const pickerInstitutions = pickerInstitutionsFor(
    institutions,
    selectedInstitutionId
  )
  const institutionAccounts = paymentAccountsFor(
    accounts,
    selectedInstitutionId
  )
  const formValues = useWatch({ control })
  const formIsValid = loanSchema.safeParse(formValues).success
  const canSave = !isPending && formIsValid && isDirty

  useLoanAccountSync({
    accounts,
    selectedAccountId,
    selectedInstitutionId,
    setValue,
  })

  const onSubmit = handleSubmit(submit)

  return (
    <>
      <FormShell
        onSubmit={onSubmit}
        submitLabel="Guardar"
        submitIcon={SaveIcon}
        isSubmitting={isPending}
        submitDisabled={!canSave}
      >
        <LoanEditIdentityFields
          control={control}
          errors={errors}
          display={display}
          selectedInstitution={selectedInstitution}
          institutionAccounts={institutionAccounts}
          openPicker={openPicker}
        />
        <LoanEditAmountFields
          control={control}
          errors={errors}
          trigger={trigger}
          currency={currency}
          defaultCurrency={defaultCurrency}
          openPicker={openPicker}
        />
        <LoanEditCalendarFields control={control} errors={errors} />
        <LoanEditDetailsFields control={control} errors={errors} />
      </FormShell>

      <FinanceCurrencyPickerSheet
        open={picker === "currency"}
        onOpenChange={closeHandlerFor("currency")}
        value={currency || defaultCurrency}
        onSelect={(next) =>
          setValue("currency", next, { shouldValidate: true })
        }
      />

      <InstitutionPickerSheet
        open={picker === "institution"}
        onOpenChange={closeHandlerFor("institution")}
        institutions={institutions}
        value={selectedInstitutionId}
        noneLabel="Prestamista externo"
        onSelect={(next) =>
          setValue("institutionId", next, { shouldValidate: true })
        }
      />

      <DestinationPickerSheet
        open={picker === "account"}
        onOpenChange={closeHandlerFor("account")}
        institutions={pickerInstitutions}
        accounts={institutionAccounts}
        cards={[]}
        display={display}
        accountsOnly
        onSelect={(next) =>
          setValue("accountId", splitLedgerTarget(next).accountId ?? "", {
            shouldValidate: true,
          })
        }
      />
    </>
  )
}
