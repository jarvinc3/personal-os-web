"use client"

import { useEffect, useRef, useState } from "react"
import type { RefObject } from "react"

import type { FinanceMoneyFieldHandle } from "@/src/modules/finance/shared/components/forms/money-field"
import type { TransferFormPicker } from "@/src/modules/finance/transactions/components/transfer-form/transfer-form-sheets"

type GuidedStep = "from" | "to" | "amount" | "done"

type GuidedTransferInput = {
  isEdit: boolean
  openPicker: (next: TransferFormPicker) => void
  amountFieldRef: RefObject<FinanceMoneyFieldHandle | null>
}

export function useGuidedTransfer({
  isEdit,
  openPicker,
  amountFieldRef,
}: GuidedTransferInput) {
  const [guidedStep, setGuidedStep] = useState<GuidedStep>(() =>
    isEdit ? "done" : "from"
  )
  const guidedFromOpened = useRef(false)
  const guidedToOpened = useRef(false)

  useEffect(() => {
    if (isEdit || guidedStep !== "from" || guidedFromOpened.current) {
      return
    }
    guidedFromOpened.current = true
    openPicker("from")
  }, [isEdit, guidedStep, openPicker])

  useEffect(() => {
    if (isEdit || guidedStep !== "to" || guidedToOpened.current) {
      return
    }
    guidedToOpened.current = true
    openPicker("to")
  }, [isEdit, guidedStep, openPicker])

  function advanceToDestination() {
    if (isEdit || guidedStep !== "from") {
      return
    }
    setGuidedStep("to")
  }

  function advanceToAmount() {
    if (isEdit || guidedStep !== "to") {
      return
    }
    setGuidedStep("amount")
    window.setTimeout(() => amountFieldRef.current?.focusAmount(), 0)
  }

  return { advanceToDestination, advanceToAmount }
}
