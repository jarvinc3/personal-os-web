"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo } from "react"
import { useForm, useWatch } from "react-hook-form"

import {
  accountBalanceSchema,
  type AccountBalanceFormValues,
} from "@/src/modules/finance/catalog/lib/account-balance-form"
import { useAdjustBalance } from "@/src/modules/finance/shared/hooks/accounts/use-balance-adjustment"
import { useDiscardChanges } from "@/src/modules/finance/shared/hooks/forms/use-discard-changes"
import {
  financeMoneyDifference,
  parseFinanceMoney,
} from "@/src/modules/finance/shared/lib/money/money"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"

type AccountBalanceFormInput = {
  open: boolean
  account: FinanceAccount | null
  onOpenChange: (open: boolean) => void
}

export function useAccountBalanceForm({
  open,
  account,
  onOpenChange,
}: AccountBalanceFormInput) {
  const mutation = useAdjustBalance()
  const {
    control,
    handleSubmit,
    reset,
    trigger,
    formState: { errors, isDirty },
  } = useForm<AccountBalanceFormValues>({
    resolver: zodResolver(accountBalanceSchema),
    defaultValues: { balance: account?.balance ?? "" },
  })

  useEffect(() => {
    if (!open) {
      return
    }
    reset({ balance: account?.balance ?? "" })
  }, [open, account?.balance, reset])

  const { requestOpenChange, discardChangesDialog } = useDiscardChanges({
    isDirty,
    onOpenChange,
  })
  const balanceValue = useWatch({ control, name: "balance" })
  const difference = financeMoneyDifference(account?.balance, balanceValue)
  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const submit = submitForm(async (values) => {
    if (!account) {
      return
    }
    const balance = parseFinanceMoney(values.balance)
    if (balance === null) {
      appToast.error({ text1: "Saldo inválido" })
      return
    }
    try {
      const adjustment = await mutation.mutateAsync({
        accountId: account.id,
        balance,
      })
      appToast.success({
        text1: adjustment.adjusted ? "Saldo reajustado" : "El saldo no cambió",
      })
      onOpenChange(false)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  return {
    control,
    errors,
    trigger,
    difference,
    submit,
    requestOpenChange,
    discardChangesDialog,
    isPending: mutation.isPending,
  }
}
