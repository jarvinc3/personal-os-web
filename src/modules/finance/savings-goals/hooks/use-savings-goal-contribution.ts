"use client"

import { useEffect, useMemo } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import type { Control } from "react-hook-form"

import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { useDiscardChanges } from "@/src/modules/finance/shared/hooks/forms/use-discard-changes"
import { useCreateSavingsGoalContribution } from "@/src/modules/finance/shared/hooks/planning/use-savings-goals"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { todayDateInput } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { monthlySavingsSuggestion } from "@/src/modules/finance/shared/lib/planning/planning-lists"
import { buildSavingsGoalContributionBody } from "@/src/modules/finance/shared/lib/planning/planning-payloads"
import { defaultContributionAccountId } from "@/src/modules/finance/savings-goals/lib/contribution-account"
import {
  savingsGoalContributionSchema,
  type SavingsGoalContributionFormValues,
} from "@/src/modules/finance/savings-goals/lib/savings-goal-contribution-form"
import { usePicker } from "@/src/shared/hooks/use-picker"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"

export type SavingsGoalAllocationMode = "CONTRIBUTION" | "WITHDRAWAL"

const EMPTY_FORM: SavingsGoalContributionFormValues = {
  amount: "",
  accountId: "",
  kind: "CONTRIBUTION",
  contributedAt: "",
  notes: "",
}

type ContributionSheetInput = {
  open: boolean
  onOpenChange: (open: boolean) => void
  goalId: string | null
  goalName?: string
  currency?: string
  targetAmount?: string
  currentAmount?: string
  targetDate?: string | null
  goalAccountId?: string | null
  mode: SavingsGoalAllocationMode
}

type ContributionFieldsInput = ContributionSheetInput

function useContributionFields({
  open,
  onOpenChange,
  currency,
  goalAccountId,
  mode,
}: ContributionFieldsInput) {
  const { config, formatLocale } = useFinanceEnabled()
  const accountsQuery = useAccounts(open)
  const institutionsQuery = useInstitutions(open)
  const goalCurrency = currency ?? config.baseCurrency
  const isWithdrawal = mode === "WITHDRAWAL"
  const activeAccounts = (accountsQuery.data ?? []).filter(
    (account) => account.isActive && account.currency === goalCurrency
  )
  const defaultAccountId = isWithdrawal
    ? (activeAccounts.find((account) => account.id !== goalAccountId)?.id ??
      activeAccounts[0]?.id ??
      "")
    : defaultContributionAccountId({
        accounts: activeAccounts,
        goalAccountId: goalAccountId ?? null,
      })
  const { picker, openPicker, closeHandlerFor } = usePicker<"none" | "account">(
    "none"
  )
  const {
    control,
    getValues,
    handleSubmit,
    reset,
    setValue,
    trigger,
    formState: { errors, isDirty },
  } = useForm<SavingsGoalContributionFormValues>({
    resolver: zodResolver(savingsGoalContributionSchema),
    defaultValues: EMPTY_FORM,
  })

  const { requestOpenChange, discardChangesDialog } = useDiscardChanges({
    isDirty,
    onOpenChange,
  })

  useEffect(() => {
    if (open) {
      reset({
        ...EMPTY_FORM,
        kind: mode,
        contributedAt: todayDateInput(),
      })
    }
  }, [open, mode, reset])

  useEffect(() => {
    if (!open || !defaultAccountId || getValues("accountId")) {
      return
    }
    setValue("accountId", defaultAccountId, { shouldValidate: true })
  }, [open, defaultAccountId, getValues, setValue])

  const display = {
    currency: goalCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  return {
    control,
    errors,
    trigger,
    setValue,
    handleSubmit,
    display,
    activeAccounts,
    institutions: institutionsQuery.data ?? [],
    isWithdrawal,
    goalCurrency,
    picker,
    openPicker,
    closeHandlerFor,
    requestOpenChange,
    discardChangesDialog,
  }
}

type ContributionAmountsInput = {
  control: Control<SavingsGoalContributionFormValues>
  activeAccounts: ReturnType<typeof useContributionFields>["activeAccounts"]
  isWithdrawal: boolean
  targetAmount?: string
  currentAmount?: string
  targetDate?: string | null
}

function useContributionAmounts({
  control,
  activeAccounts,
  isWithdrawal,
  targetAmount,
  currentAmount,
  targetDate,
}: ContributionAmountsInput) {
  const target = parseFinanceMoney(targetAmount)
  const saved = parseFinanceMoney(currentAmount)
  const typedAmount = useWatch({ control, name: "amount" })
  const selectedAccountId = useWatch({ control, name: "accountId" })
  const typedAmountValue = parseFinanceMoney(typedAmount)
  const originAccount =
    activeAccounts.find((account) => account.id === selectedAccountId) ?? null
  const originFreeBalance =
    !isWithdrawal && originAccount
      ? parseFinanceMoney(originAccount.freeBalance)
      : null
  const exceedsFreeBalance =
    originFreeBalance !== null &&
    typedAmountValue !== null &&
    typedAmountValue > originFreeBalance
  const withdrawalExceeds =
    isWithdrawal && typedAmountValue !== null && saved !== null
      ? typedAmountValue > saved
      : false
  const projectedAmount =
    saved !== null ? saved + (typedAmountValue ?? 0) : null
  const surplusAfterContribution =
    !isWithdrawal &&
    target !== null &&
    projectedAmount !== null &&
    projectedAmount > target
      ? projectedAmount - target
      : null
  const remaining = target !== null && saved !== null ? target - saved : null

  return {
    originAccountName: originAccount?.name ?? "la cuenta",
    originFreeBalance,
    exceedsFreeBalance,
    withdrawalExceeds,
    surplusAfterContribution,
    remaining,
    suggestion: monthlySavingsSuggestion({
      targetAmount,
      currentAmount,
      targetDate,
      now: new Date(),
    }),
  }
}

type ContributionSubmitInput = {
  goalId: string | null
  isWithdrawal: boolean
  withdrawalExceeds: boolean
  handleSubmit: ReturnType<typeof useContributionFields>["handleSubmit"]
  onOpenChange: (open: boolean) => void
}

function useContributionSubmit({
  goalId,
  isWithdrawal,
  withdrawalExceeds,
  handleSubmit,
  onOpenChange,
}: ContributionSubmitInput) {
  const createMutation = useCreateSavingsGoalContribution()
  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const onSubmit = submitForm(async (values) => {
    if (!goalId) {
      return
    }
    if (withdrawalExceeds) {
      appToast.error({ text1: "El retiro supera lo disponible" })
      return
    }
    const payload = buildSavingsGoalContributionBody({
      amount: values.amount,
      kind: values.kind,
      date: values.contributedAt,
      notes: values.notes,
      ...(isWithdrawal
        ? { toAccountId: values.accountId }
        : { fromAccountId: values.accountId }),
    })
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }
    try {
      await createMutation.mutateAsync({ goalId, body: payload.body })
      appToast.success({
        text1: isWithdrawal ? "Retiro registrado" : "Aporte registrado",
      })
      onOpenChange(false)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  return { onSubmit, isSubmitting: createMutation.isPending }
}

export function useSavingsGoalContribution(input: ContributionSheetInput) {
  const fields = useContributionFields(input)
  const amounts = useContributionAmounts({
    control: fields.control,
    activeAccounts: fields.activeAccounts,
    isWithdrawal: fields.isWithdrawal,
    targetAmount: input.targetAmount,
    currentAmount: input.currentAmount,
    targetDate: input.targetDate,
  })
  const submit = useContributionSubmit({
    goalId: input.goalId,
    isWithdrawal: fields.isWithdrawal,
    withdrawalExceeds: amounts.withdrawalExceeds,
    handleSubmit: fields.handleSubmit,
    onOpenChange: input.onOpenChange,
  })

  return {
    ...fields,
    ...amounts,
    ...submit,
    goalName: input.goalName,
    currentAmount: input.currentAmount,
    selectAccount: (next: string) =>
      fields.setValue("accountId", next, { shouldValidate: true }),
  }
}

export type SavingsGoalContributionState = ReturnType<
  typeof useSavingsGoalContribution
>
