"use client"

import { useEffect } from "react"
import type { RefObject } from "react"

import type { FinanceMoneyFieldHandle } from "@/src/modules/finance/shared/components/forms/money-field"
import type { TransactionFormPicker } from "@/src/modules/finance/transactions/components/transaction-form/transaction-form-sheets"
import {
  shouldFocusGuidedAmount,
  shouldOpenGuidedPicker,
  type TransactionGuidedStep,
} from "@/src/modules/finance/transactions/lib/transaction/guided/guided-transaction-flow"

type TransactionGuidedEffectsInput = {
  isEdit: boolean
  guidedStep: TransactionGuidedStep
  picker: TransactionFormPicker
  openPicker: (picker: TransactionFormPicker) => void
  amountFieldRef: RefObject<FinanceMoneyFieldHandle | null>
  categoryOpenedRef: RefObject<boolean>
  destinationOpenedRef: RefObject<boolean>
  amountFocusedRef: RefObject<boolean>
}

/**
 * Dispara los pasos automáticos del alta cuando el drawer anterior ya terminó
 * de cerrar, una sola vez por paso.
 */
export function useTransactionGuidedEffects({
  isEdit,
  guidedStep,
  picker,
  openPicker,
  amountFieldRef,
  categoryOpenedRef,
  destinationOpenedRef,
  amountFocusedRef,
}: TransactionGuidedEffectsInput): void {
  const pickerIsClosed = picker === "none"

  useEffect(() => {
    if (
      !shouldOpenGuidedPicker({
        isEdit,
        step: guidedStep,
        stepToOpen: "category",
        pickerIsClosed,
        alreadyOpened: categoryOpenedRef.current,
      })
    ) {
      return
    }
    categoryOpenedRef.current = true
    openPicker("category")
  }, [isEdit, guidedStep, pickerIsClosed, openPicker, categoryOpenedRef])

  useEffect(() => {
    if (
      !shouldOpenGuidedPicker({
        isEdit,
        step: guidedStep,
        stepToOpen: "destination",
        pickerIsClosed,
        alreadyOpened: destinationOpenedRef.current,
      })
    ) {
      return
    }
    destinationOpenedRef.current = true
    openPicker("destination")
  }, [isEdit, guidedStep, pickerIsClosed, openPicker, destinationOpenedRef])

  useEffect(() => {
    if (
      !shouldFocusGuidedAmount({
        isEdit,
        step: guidedStep,
        pickerIsClosed,
        alreadyFocused: amountFocusedRef.current,
      })
    ) {
      return
    }
    amountFocusedRef.current = true
    const timer = window.setTimeout(
      () => amountFieldRef.current?.focusAmount(),
      0
    )
    return () => window.clearTimeout(timer)
  }, [isEdit, guidedStep, pickerIsClosed, amountFocusedRef, amountFieldRef])
}
