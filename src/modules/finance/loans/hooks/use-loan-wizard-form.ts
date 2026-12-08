"use client"

import { format } from "date-fns"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMemo } from "react"
import { useForm, useWatch } from "react-hook-form"

import {
  loanWizardSchema,
  type LoanWizardValues,
} from "@/src/modules/finance/loans/lib/loan-form"
import { roundToCents } from "@/src/modules/finance/loans/lib/loan-wizard"
import { loanWizardPlan } from "@/src/modules/finance/loans/lib/loan-wizard-plan"
import { useLoanWizardDefaults } from "@/src/modules/finance/loans/hooks/use-loan-wizard-defaults"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { useCreateLoan } from "@/src/modules/finance/shared/hooks/instruments/use-loans"
import { todayDateInput } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import { buildLoanBody } from "@/src/modules/finance/shared/lib/planning/planning-payloads"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

function wizardDefaults(
  defaultCurrency: string,
  defaultInstitutionId: string,
  prefill: Partial<LoanWizardValues>
): LoanWizardValues {
  return {
    who: "BANK",
    name: "",
    lenderName: "",
    institutionId: defaultInstitutionId,
    amount: "",
    currency: defaultCurrency,
    freq: "MONTHLY",
    periods: "36",
    known: "RATE",
    ratePercent: "",
    installment: "",
    accountId: CATALOG_NONE,
    disbursementAccountId: CATALOG_NONE,
    disbursementDate: todayDateInput(),
    rateType: "FIXED",
    insuranceAmount: "",
    notes: "",
    ...prefill,
  }
}

type LoanWizardFormInput = {
  defaultCurrency: string
  defaultInstitutionId: string
  prefill: Partial<LoanWizardValues>
  onDone: () => void
}

export function useLoanWizardForm({
  defaultCurrency,
  defaultInstitutionId,
  prefill,
  onDone,
}: LoanWizardFormInput) {
  const createMutation = useCreateLoan()
  const accountsQuery = useAccounts(true)
  const institutionsQuery = useInstitutions(true)
  const accounts = useMemo(() => accountsQuery.data ?? [], [accountsQuery.data])
  const institutions = useMemo(
    () => institutionsQuery.data ?? [],
    [institutionsQuery.data]
  )
  const {
    control,
    getValues,
    handleSubmit,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<LoanWizardValues>({
    mode: "onTouched",
    resolver: zodResolver(loanWizardSchema),
    defaultValues: wizardDefaults(
      defaultCurrency,
      defaultInstitutionId,
      prefill
    ),
  })
  const values = useWatch({ control }) as LoanWizardValues
  const who = values?.who ?? "BANK"
  const selectedInstitution =
    institutions.find((item) => item.id === values?.institutionId) ?? null

  useLoanWizardDefaults({
    accounts,
    accountsReady: accountsQuery.isSuccess,
    institutions,
    institutionsReady: institutionsQuery.isSuccess,
    currency: values?.currency,
    getValues,
    setValue,
  })

  const plan = useMemo(() => loanWizardPlan({ values }), [values])

  const submit = handleSubmit(async (formValues) => {
    if (!plan) {
      appToast.error({ text1: "Revisa el monto y el plazo" })
      return
    }
    const lenderName =
      formValues.who === "BANK"
        ? (selectedInstitution?.name ?? "")
        : formValues.lenderName.trim()
    const payload = buildLoanBody({
      name: formValues.name,
      lenderName,
      originalAmount: formValues.amount,
      currentBalance: String(plan.outstandingBalance),
      installmentAmount: String(plan.installmentAmount),
      installmentFreq: formValues.freq,
      totalInstallments: formValues.periods,
      paidInstallments: String(plan.paidPeriods),
      nextDueDate: format(plan.nextDueDate, "yyyy-MM-dd"),
      institutionId:
        formValues.who === "BANK" ? formValues.institutionId : CATALOG_NONE,
      accountId: formValues.accountId,
      disbursementAccountId: formValues.disbursementAccountId,
      currency: formValues.currency,
      interestRatePercent: String(roundToCents(plan.annualRate * 100)),
      rateType: formValues.rateType,
      insuranceAmount: formValues.insuranceAmount,
      disbursementDate: formValues.disbursementDate,
      notes: formValues.notes,
    })
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }
    try {
      await createMutation.mutateAsync(payload.body)
      const hasDisbursement =
        formValues.disbursementAccountId !== CATALOG_NONE &&
        formValues.disbursementAccountId !== ""
      appToast.success({
        text1: "Préstamo creado",
        text2: hasDisbursement
          ? "El capital entró a la cuenta elegida."
          : "El dinero no entró a ninguna cuenta.",
      })
      onDone()
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  return {
    control,
    errors,
    values,
    who,
    plan,
    accounts,
    institutions,
    selectedInstitution,
    setValue,
    trigger,
    submit,
    isPending: createMutation.isPending,
  }
}
