"use client"

import { useRef, useState } from "react"
import type { UseFormGetValues } from "react-hook-form"

import type { FinanceMoneyFieldHandle } from "@/src/modules/finance/shared/components/forms/money-field"
import { parseFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import type { TransactionFormValues } from "@/src/modules/finance/transactions/lib/transaction/transaction-form"
import {
  initialGuidedStep,
  nextGuidedStep,
  type TransactionGuidedStep,
} from "@/src/modules/finance/transactions/lib/transaction/guided/guided-transaction-flow"

export type GuidedStep = TransactionGuidedStep

export function useTransactionFormNavigation({
  isEdit,
  getValues,
}: {
  isEdit: boolean
  getValues: UseFormGetValues<TransactionFormValues>
}) {
  const [guidedStep, setGuidedStep] = useState<GuidedStep>(() =>
    initialGuidedStep(isEdit)
  )
  const amountFieldRef = useRef<FinanceMoneyFieldHandle>(null)
  const guidedCategoryOpenedRef = useRef(false)
  const guidedDestinationOpenedRef = useRef(false)
  const guidedAmountFocusedRef = useRef(false)

  function advanceToDestination() {
    setGuidedStep((step) => nextGuidedStep(step, "categorySelected", isEdit))
  }

  function advanceToAmount() {
    setGuidedStep((step) => nextGuidedStep(step, "destinationSelected", isEdit))
  }

  function finishGuidedFlow() {
    const amount = parseFinanceMoney(getValues("amount"))
    if (amount === null || amount <= 0) {
      return
    }
    setGuidedStep((step) => nextGuidedStep(step, "amountCommitted", isEdit))
  }

  return {
    guidedStep,
    amountFieldRef,
    guidedCategoryOpenedRef,
    guidedDestinationOpenedRef,
    guidedAmountFocusedRef,
    finishGuidedFlow,
    advanceToDestination,
    advanceToAmount,
  }
}
