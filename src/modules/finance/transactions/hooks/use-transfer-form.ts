"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useId, useRef } from "react"
import { useForm } from "react-hook-form"

import type { FinanceMoneyFieldHandle } from "@/src/modules/finance/shared/components/forms/money-field"
import { useFinanceAmountEntry } from "@/src/modules/finance/shared/hooks/money/use-finance-amount-entry"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import type { TransferFormPicker } from "@/src/modules/finance/transactions/components/transfer-form/transfer-form-sheets"
import { useGuidedTransfer } from "@/src/modules/finance/transactions/hooks/use-guided-transfer"
import { useTransferFx } from "@/src/modules/finance/transactions/hooks/use-transfer-fx"
import { useTransferSubmit } from "@/src/modules/finance/transactions/hooks/use-transfer-submit"
import { useTransferTargets } from "@/src/modules/finance/transactions/hooks/use-transfer-targets"
import {
  transferSchema,
  type TransferFormValues,
} from "@/src/modules/finance/transactions/lib/transfer/transfer-form"
import { shouldReplacePickerAfterTarget } from "@/src/modules/finance/transactions/lib/transfer/guided-transfer"
import { transferDefaults } from "@/src/modules/finance/transactions/lib/transfer/transfer-form-values"
import { useUserTimeZone } from "@/src/modules/settings/hooks/use-user-time-zone"
import { usePicker } from "@/src/shared/hooks/use-picker"

type TransferFormInput = {
  defaultCurrency: string
  defaultAccountId: string | null
  enabled: boolean
  display: FinanceMoneyDisplay
  transfer: FinanceTransaction | null
  onDone: () => void
}

function pickExcludedTarget(
  picker: TransferFormPicker,
  fromTarget: string,
  toTarget: string
): string | null {
  if (picker === "to") {
    return fromTarget
  }
  if (picker === "from") {
    return toTarget
  }
  return null
}

export function useTransferForm({
  defaultCurrency,
  defaultAccountId,
  enabled,
  display,
  transfer,
  onDone,
}: TransferFormInput) {
  const isEdit = Boolean(transfer)
  const { picker, openPicker, closeHandlerFor } =
    usePicker<TransferFormPicker>("none")
  const timeZone = useUserTimeZone()
  const statusSwitchId = useId()
  const destinationPendingId = useId()
  const { amountEntry, setAmountEntry } = useFinanceAmountEntry()
  const amountFieldRef = useRef<FinanceMoneyFieldHandle>(null)
  const {
    control,
    handleSubmit,
    setValue,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<TransferFormValues>({
    mode: "onTouched",
    resolver: zodResolver(transferSchema),
    defaultValues: transferDefaults(transfer, defaultCurrency),
  })

  const targets = useTransferTargets({
    enabled,
    defaultAccountId,
    getValues,
    setValue,
  })
  const fx = useTransferFx({
    control,
    setValue,
    accounts: targets.accounts,
    cards: targets.cards,
    defaultCurrency,
    display,
    isEdit,
    transfer,
  })
  const guided = useGuidedTransfer({
    isEdit,
    openPicker,
    amountFieldRef,
    picker,
  })

  const submit = useTransferSubmit({
    isEdit,
    transfer,
    isRateTouched: fx.isRateTouched,
    timeZone,
    handleSubmit,
    onDone,
    display,
  })
  const formIsValid = transferSchema.safeParse(fx.formValues).success
  const canSave =
    !submit.isSubmitting &&
    targets.targetsReady &&
    targets.canTransfer &&
    formIsValid
  const excludeTarget = pickExcludedTarget(picker, fx.fromTarget, fx.toTarget)

  function selectTarget(next: string) {
    const field = picker === "to" ? "toTarget" : "fromTarget"
    const other = field === "toTarget" ? fx.fromTarget : fx.toTarget
    if (next === other) {
      return
    }
    setValue(field, next, { shouldValidate: true })
    if (field === "fromTarget") {
      const replacesPicker =
        shouldReplacePickerAfterTarget({
          isEdit,
          step: guided.guidedStep,
          selected: "from",
        }) && guided.advanceToDestination()
      if (!replacesPicker) {
        closeHandlerFor(picker)(false)
      }
      return
    }
    guided.advanceToAmount()
    closeHandlerFor(picker)(false)
  }

  function selectCurrency(next: string) {
    setValue("currency", next)
  }

  return {
    isEdit,
    control,
    errors,
    trigger,
    targets,
    fx,
    picker,
    openPicker,
    closeHandlerFor,
    guidedStep: guided.guidedStep,
    excludeTarget,
    selectTarget,
    selectCurrency,
    onSubmit: submit.onSubmit,
    isSubmitting: submit.isSubmitting,
    canSave,
    amountEntry,
    setAmountEntry,
    statusSwitchId,
    destinationPendingId,
    amountFieldRef,
  }
}

export type TransferFormState = ReturnType<typeof useTransferForm>
