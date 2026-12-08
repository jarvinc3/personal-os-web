"use client"

import { useMemo, useState } from "react"
import type { UseFormHandleSubmit } from "react-hook-form"

import type { CardBalanceFormValues } from "@/src/modules/finance/catalog/lib/card-balance-form"
import type { CardBalanceMode } from "@/src/modules/finance/catalog/lib/card-balance-values"
import { useAdjustBalance } from "@/src/modules/finance/shared/hooks/accounts/use-balance-adjustment"
import {
  useDeleteCardBalance,
  useUpdateCardBalance,
  useUpdateCardCreditLimit,
} from "@/src/modules/finance/shared/hooks/instruments/use-cards"
import { buildCardBalanceBody } from "@/src/modules/finance/shared/lib/catalog/catalog-payloads"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"

type CardBalanceSaveInput = {
  card: FinanceCard | null
  mode: CardBalanceMode
  existingCurrencies: readonly string[]
  handleSubmit: UseFormHandleSubmit<CardBalanceFormValues>
  onDone: () => void
}

function balanceSaveMessage(mode: CardBalanceMode, adjusted: boolean): string {
  if (mode.kind === "add") {
    return "Moneda agregada"
  }
  return adjusted ? "Saldo reajustado" : "Saldo actualizado"
}

export function useCardBalanceSave({
  card,
  mode,
  existingCurrencies,
  handleSubmit,
  onDone,
}: CardBalanceSaveInput) {
  const mutation = useAdjustBalance()
  const openingBalanceMutation = useUpdateCardBalance()
  const creditLimitMutation = useUpdateCardCreditLimit()
  const deleteBalanceMutation = useDeleteCardBalance()
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const saving =
    mutation.isPending ||
    openingBalanceMutation.isPending ||
    creditLimitMutation.isPending ||
    deleteBalanceMutation.isPending

  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const submit = submitForm(async (values) => {
    if (!card) {
      return
    }
    if (
      mode.kind === "add" &&
      existingCurrencies.some(
        (code) => code.toUpperCase() === values.currency.toUpperCase()
      )
    ) {
      appToast.error({ text1: "Cada moneda solo puede usarse una vez" })
      return
    }
    const payload = buildCardBalanceBody(values, {
      requireCreditLimit: card.type === "CREDIT",
    })
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }
    try {
      const adjustment = await mutation.mutateAsync({
        cardId: card.id,
        currency: payload.body.currency,
        balance: payload.body.balance,
      })
      const openedAtZero = mode.kind === "add" && !adjustment.adjusted
      if (openedAtZero) {
        await openingBalanceMutation.mutateAsync({
          id: card.id,
          body: payload.body,
        })
      } else if (
        card.type === "CREDIT" &&
        payload.body.creditLimit !== undefined
      ) {
        await creditLimitMutation.mutateAsync({
          id: card.id,
          body: {
            currency: payload.body.currency,
            creditLimit: payload.body.creditLimit,
          },
        })
      }
      appToast.success({
        text1:
          mode.kind === "add"
            ? "Moneda agregada"
            : adjustment.adjusted
              ? "Saldo reajustado"
              : "Saldo actualizado",
      })
      onDone()
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  async function deleteCurrency(): Promise<void> {
    if (!card || mode.kind !== "edit") {
      return
    }
    try {
      await deleteBalanceMutation.mutateAsync({
        id: card.id,
        currency: mode.currency,
      })
      appToast.success({ text1: `${mode.currency} eliminada` })
      onDone()
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return {
    saving,
    isDeleting: deleteBalanceMutation.isPending,
    submit,
    deleteCurrency,
    confirmDeleteOpen,
    askDelete: () => setConfirmDeleteOpen(true),
    setConfirmDeleteOpen,
  }
}
