"use client"

import { useEffect, useMemo, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  useForm,
  useWatch,
  type UseFormGetValues,
  type UseFormSetValue,
} from "react-hook-form"

import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { useDiscardChanges } from "@/src/modules/finance/shared/hooks/forms/use-discard-changes"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import {
  useCreateSavingsGoal,
  useSavingsGoals,
  useUpdateSavingsGoal,
} from "@/src/modules/finance/shared/hooks/planning/use-savings-goals"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import {
  formatPlanningDate,
  monthlySavingsSuggestion,
} from "@/src/modules/finance/shared/lib/planning/planning-lists"
import { buildSavingsGoalBody } from "@/src/modules/finance/shared/lib/planning/planning-payloads"
import type {
  FinanceAccount,
  FinanceSavingsGoal,
} from "@/src/modules/finance/shared/types/entities.types"
import { eligibleGoalAccounts } from "@/src/modules/finance/savings-goals/lib/savings-goal-accounts"
import {
  savingsGoalSchema,
  type SavingsGoalFormValues,
} from "@/src/modules/finance/savings-goals/lib/savings-goal-form"
import { usePicker } from "@/src/shared/hooks/use-picker"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"

function toFormValues(
  goal: FinanceSavingsGoal | null,
  defaultCurrency: string
): SavingsGoalFormValues {
  return {
    name: goal?.name ?? "",
    description: goal?.description ?? "",
    targetAmount: goal?.targetAmount ?? "",
    accountId: goal?.accountId ?? "",
    mode: goal?.mode ?? "EARMARK",
    currentAmount: goal?.currentAmount ?? "",
    currency: goal?.currency ?? defaultCurrency,
    targetDate: formatPlanningDate(goal?.targetDate),
  }
}

type SavingsGoalSheetInput = {
  open: boolean
  onOpenChange: (open: boolean) => void
  goal: FinanceSavingsGoal | null
  defaultCurrency: string
}

function useSavingsGoalAccountSelection({
  open,
  accountsData,
  accountsPending,
  goalsData,
  goalsPending,
  mode,
  currentGoalId,
  createdAccounts,
  getValues,
  setValue,
}: {
  open: boolean
  accountsData: readonly FinanceAccount[] | undefined
  accountsPending: boolean
  goalsData: readonly FinanceSavingsGoal[] | undefined
  goalsPending: boolean
  mode: SavingsGoalFormValues["mode"]
  currentGoalId: string | null
  createdAccounts: readonly FinanceAccount[]
  getValues: UseFormGetValues<SavingsGoalFormValues>
  setValue: UseFormSetValue<SavingsGoalFormValues>
}) {
  const accounts = useMemo(() => {
    const loaded = accountsData ?? []
    const extra = createdAccounts.filter(
      (created) => !loaded.some((account) => account.id === created.id)
    )
    return [...loaded, ...extra]
  }, [accountsData, createdAccounts])
  const eligibleAccounts = useMemo(
    () =>
      eligibleGoalAccounts({
        accounts,
        goals: goalsData ?? [],
        mode,
        currentGoalId,
      }),
    [accounts, goalsData, mode, currentGoalId]
  )

  useEffect(() => {
    if (!open || accountsPending || goalsPending) {
      return
    }
    const current = getValues("accountId")
    if (
      current &&
      (currentGoalId !== null ||
        eligibleAccounts.some((account) => account.id === current))
    ) {
      return
    }
    const first = eligibleAccounts[0]
    setValue("accountId", first?.id ?? "", { shouldValidate: true })
  }, [
    open,
    accountsPending,
    goalsPending,
    currentGoalId,
    eligibleAccounts,
    getValues,
    setValue,
  ])

  return { accounts, eligibleAccounts }
}

function useSavingsGoalForm({
  open,
  onOpenChange,
  goal,
  defaultCurrency,
}: SavingsGoalSheetInput) {
  const accountsQuery = useAccounts(open)
  const institutionsQuery = useInstitutions(open)
  const goalsQuery = useSavingsGoals(open)
  const [createdAccounts, setCreatedAccounts] = useState<FinanceAccount[]>([])
  const {
    control,
    getValues,
    handleSubmit,
    reset,
    setValue,
    trigger,
    formState: { errors, isDirty },
  } = useForm<SavingsGoalFormValues>({
    mode: "onTouched",
    resolver: zodResolver(savingsGoalSchema),
    defaultValues: toFormValues(goal, defaultCurrency),
  })

  const { requestOpenChange, discardChangesDialog } = useDiscardChanges({
    isDirty,
    onOpenChange,
  })
  const currency = useWatch({ control, name: "currency" })
  const mode = useWatch({ control, name: "mode" })
  const accountId = useWatch({ control, name: "accountId" })
  const currentAmount = useWatch({ control, name: "currentAmount" })
  const { config, formatLocale } = useFinanceEnabled()
  const display = {
    currency: currency || defaultCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }
  const { picker, openPicker, closeHandlerFor } = usePicker<
    "none" | "currency" | "account" | "accountCreate"
  >("none")
  const { accounts, eligibleAccounts } = useSavingsGoalAccountSelection({
    open,
    accountsData: accountsQuery.data,
    accountsPending: accountsQuery.isPending,
    goalsData: goalsQuery.data,
    goalsPending: goalsQuery.isPending,
    mode,
    currentGoalId: goal?.id ?? null,
    createdAccounts,
    getValues,
    setValue,
  })
  const selectedAccount =
    accounts.find((account) => account.id === accountId) ?? null
  const isDedicated = mode === "DEDICATED"
  const progressAmount = isDedicated
    ? (selectedAccount?.balance ?? goal?.currentAmount ?? "")
    : currentAmount

  useEffect(() => {
    if (!open) {
      return
    }
    reset(toFormValues(goal, defaultCurrency))
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCreatedAccounts([])
  }, [open, goal, defaultCurrency, reset])

  function selectCreatedAccount(account: FinanceAccount) {
    setCreatedAccounts((previous) => [
      ...previous.filter((item) => item.id !== account.id),
      account,
    ])
    setValue("accountId", account.id, { shouldValidate: true })
    closeHandlerFor("accountCreate")(false)
  }

  return {
    control,
    errors,
    getValues,
    handleSubmit,
    setValue,
    trigger,
    display,
    eligibleAccounts,
    selectedAccount,
    progressAmount,
    isDedicated,
    mode,
    accountId,
    institutions: institutionsQuery.data ?? [],
    currency,
    picker,
    openPicker,
    closeHandlerFor,
    selectCreatedAccount,
    requestOpenChange,
    discardChangesDialog,
    isEdit: Boolean(goal),
  }
}

function useSavingsGoalSuggestion({
  control,
  currentAmountOverride,
}: {
  control: ReturnType<typeof useSavingsGoalForm>["control"]
  currentAmountOverride: string | null
}) {
  const targetAmount = useWatch({ control, name: "targetAmount" })
  const currentAmount = useWatch({ control, name: "currentAmount" })
  const targetDate = useWatch({ control, name: "targetDate" })

  return monthlySavingsSuggestion({
    targetAmount,
    currentAmount: currentAmountOverride ?? currentAmount,
    targetDate,
    now: new Date(),
  })
}

function useSavingsGoalSubmit({
  goal,
  isEdit,
  handleSubmit,
  onOpenChange,
}: {
  goal: FinanceSavingsGoal | null
  isEdit: boolean
  handleSubmit: ReturnType<typeof useSavingsGoalForm>["handleSubmit"]
  onOpenChange: (open: boolean) => void
}) {
  const createMutation = useCreateSavingsGoal()
  const updateMutation = useUpdateSavingsGoal()
  const isPending = createMutation.isPending || updateMutation.isPending
  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const onSubmit = submitForm(async (values) => {
    const payload = buildSavingsGoalBody(values, { isUpdate: isEdit })
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }
    try {
      if (goal) {
        await updateMutation.mutateAsync({ id: goal.id, body: payload.body })
        appToast.success({ text1: "Meta actualizada" })
      } else {
        await createMutation.mutateAsync(payload.body)
        appToast.success({ text1: "Meta creada" })
      }
      onOpenChange(false)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  return { onSubmit, isPending }
}

export function useSavingsGoalSheet(input: SavingsGoalSheetInput) {
  const form = useSavingsGoalForm(input)
  const suggestion = useSavingsGoalSuggestion({
    control: form.control,
    currentAmountOverride: form.isDedicated ? form.progressAmount : null,
  })
  const submit = useSavingsGoalSubmit({
    goal: input.goal,
    isEdit: form.isEdit,
    handleSubmit: form.handleSubmit,
    onOpenChange: input.onOpenChange,
  })

  return {
    ...form,
    goal: input.goal,
    defaultCurrency: input.defaultCurrency,
    suggestion,
    onSubmit: submit.onSubmit,
    isPending: submit.isPending,
  }
}

export type SavingsGoalSheetState = ReturnType<typeof useSavingsGoalSheet>
