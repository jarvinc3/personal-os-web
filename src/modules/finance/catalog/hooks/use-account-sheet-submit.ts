"use client"

import { useMemo } from "react"
import type { UseFormHandleSubmit } from "react-hook-form"

import { useAdjustBalance } from "@/src/modules/finance/shared/hooks/accounts/use-balance-adjustment"
import {
  useCreateAccount,
  useUpdateAccount,
} from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { buildCreateAccountBody } from "@/src/modules/finance/shared/lib/catalog/catalog-payloads"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceInstitutionType } from "@/src/modules/finance/shared/constants/catalog"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import type { AccountFormValues } from "@/src/modules/finance/catalog/lib/account-form"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"

export function useAccountSheetSubmit({
  account,
  isEdit,
  lastFourOnly,
  institutionType,
  onCreated,
  onOpenChange,
  handleSubmit,
}: {
  account: FinanceAccount | null
  isEdit: boolean
  lastFourOnly: boolean
  institutionType: FinanceInstitutionType | null
  onCreated: ((account: FinanceAccount) => void) | undefined
  onOpenChange: (open: boolean) => void
  handleSubmit: UseFormHandleSubmit<AccountFormValues>
}) {
  const createMutation = useCreateAccount()
  const updateMutation = useUpdateAccount()
  const adjustBalance = useAdjustBalance()
  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const onSubmit = submitForm(async (values) => {
    const { initialBalance, ...accountValues } = values
    const payload = buildCreateAccountBody(
      {
        ...accountValues,
        accountNumber:
          accountValues.type === "CASH" ? "" : accountValues.accountNumber,
      },
      { isUpdate: isEdit, lastFourOnly, institutionType }
    )
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }
    try {
      if (account) {
        await updateMutation.mutateAsync({
          id: account.id,
          body: payload.body,
        })
        appToast.success({ text1: "Cuenta actualizada" })
      } else {
        const created = await createMutation.mutateAsync(payload.body)
        const parsedInitialBalance = parseFinanceMoney(initialBalance)
        if (parsedInitialBalance !== null && parsedInitialBalance > 0) {
          try {
            await adjustBalance.mutateAsync({
              accountId: created.id,
              balance: parsedInitialBalance,
            })
          } catch (error) {
            // La cuenta ya existe: en el paso a paso se aprueba ese id y el
            // saldo se corrige después, sin repetir el alta.
            if (onCreated) {
              appToast.error({ text1: financeErrorMessage(error) })
              onCreated(created)
              return
            }
            throw error
          }
        }
        appToast.success({ text1: "Cuenta creada" })
        if (onCreated) {
          onCreated(created)
          return
        }
      }
      onOpenChange(false)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  const isPending =
    createMutation.isPending ||
    updateMutation.isPending ||
    adjustBalance.isPending

  return { onSubmit, isPending }
}
