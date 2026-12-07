"use client"

import { useRef, useState } from "react"
import type { UseFormGetValues } from "react-hook-form"

import type { FinanceMoneyFieldHandle } from "@/src/modules/finance/shared/components/forms/money-field"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { TransactionFormValues } from "@/src/modules/finance/transactions/lib/transaction/transaction-form"

export type GuidedStep = "category" | "amount" | "destination" | "done"

export function useTransactionFormNavigation({
  isEdit,
  getValues,
}: {
  isEdit: boolean
  getValues: UseFormGetValues<TransactionFormValues>
}) {
  const [guidedStep, setGuidedStep] = useState<GuidedStep>(() =>
    isEdit ? "done" : "category"
  )
  const amountFieldRef = useRef<FinanceMoneyFieldHandle>(null)
  const guidedDestinationOpenedRef = useRef(false)

  function finishGuidedFlow() {
    setGuidedStep("done")
  }

  function advanceToAmount() {
    if (isEdit || guidedStep !== "category") {
      return
    }
    setGuidedStep("amount")
    window.setTimeout(() => amountFieldRef.current?.focusAmount(), 0)
  }

  /** The amount is the step that sends the form to the destination. */
  function advanceToDestination() {
    if (isEdit) {
      return
    }
    const amount = parseFinanceMoney(getValues("amount"))
    if (amount === null || amount <= 0) {
      return
    }
    setGuidedStep("destination")
  }

  return {
    guidedStep,
    amountFieldRef,
    guidedDestinationOpenedRef,
    finishGuidedFlow,
    advanceToAmount,
    advanceToDestination,
  }
}
