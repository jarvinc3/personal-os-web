"use client"

import { useEffect, useRef, useState } from "react"
import type { RefObject } from "react"

import type { FinanceMoneyFieldHandle } from "@/src/modules/finance/shared/components/forms/money-field"
import type { TransferFormPicker } from "@/src/modules/finance/transactions/components/transfer-form/transfer-form-sheets"
import {
  initialGuidedTransferStep,
  nextGuidedTransferStep,
  shouldFocusTransferAmount,
  type GuidedTransferStep,
} from "@/src/modules/finance/transactions/lib/transfer/guided-transfer"

type GuidedTransferInput = {
  isEdit: boolean
  openPicker: (next: TransferFormPicker) => void
  amountFieldRef: RefObject<FinanceMoneyFieldHandle | null>
  picker: TransferFormPicker
}

export function useGuidedTransfer({
  isEdit,
  openPicker,
  amountFieldRef,
  picker,
}: GuidedTransferInput) {
  const [guidedStep, setGuidedStep] = useState<GuidedTransferStep>(() =>
    initialGuidedTransferStep(isEdit)
  )
  const guidedFromOpened = useRef(false)
  const amountFocusedRef = useRef(false)
  const pickerIsClosed = picker === "none"

  useEffect(() => {
    if (
      isEdit ||
      guidedStep !== "from" ||
      guidedFromOpened.current ||
      !pickerIsClosed
    ) {
      return
    }
    guidedFromOpened.current = true
    openPicker("from")
  }, [isEdit, guidedStep, openPicker, pickerIsClosed])

  useEffect(() => {
    if (
      !shouldFocusTransferAmount({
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
  }, [isEdit, guidedStep, pickerIsClosed, amountFieldRef])

  /** Reemplaza el picker de origen por el de destino sin cerrarlo antes. */
  function advanceToDestination(): boolean {
    if (isEdit || guidedStep !== "from") {
      return false
    }
    setGuidedStep((step) =>
      nextGuidedTransferStep(step, "fromSelected", isEdit)
    )
    openPicker("to")
    return true
  }

  function advanceToAmount(): void {
    setGuidedStep((step) => nextGuidedTransferStep(step, "toSelected", isEdit))
  }

  return {
    guidedStep,
    advanceToDestination,
    advanceToAmount,
  }
}
