"use client"

import { useEffect, useRef } from "react"
import type { UseFormGetValues, UseFormSetValue } from "react-hook-form"

import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import {
  cashAccountNameFor,
  cashCurrencyMissing,
} from "@/src/modules/finance/shared/lib/instruments/cash"
import type { FinanceCashSummary } from "@/src/modules/finance/shared/types/entities.types"
import type { AccountFormValues } from "@/src/modules/finance/catalog/lib/account-form"
import { resolveAccountFormReset } from "@/src/modules/finance/catalog/lib/account-form-session"

export function useAccountSheetEffects({
  open,
  accountId,
  initialValues,
  reset,
  selectedInstitutionId,
  institutionId,
  setValue,
  getValues,
  lockType,
  isEdit,
  accountType,
  accountCurrency,
  defaultCurrency,
  cash,
}: {
  open: boolean
  accountId: string | null
  initialValues: AccountFormValues
  reset: (values: AccountFormValues) => void
  selectedInstitutionId: string | undefined
  institutionId: string
  setValue: UseFormSetValue<AccountFormValues>
  getValues: UseFormGetValues<AccountFormValues>
  lockType: boolean
  isEdit: boolean
  accountType: AccountFormValues["type"]
  accountCurrency: string
  defaultCurrency: string
  cash: FinanceCashSummary | undefined
}) {
  const appliedFormSession = useRef<string | null>(null)
  // Reinicia solo al abrir la hoja o al cambiar de cuenta: cambiar de
  // institución conserva lo escrito y solo sincroniza `institutionId`.
  useEffect(() => {
    const resetPlan = resolveAccountFormReset({
      session: { open, accountId },
      appliedSession: appliedFormSession.current,
      initialValues,
    })
    appliedFormSession.current = resetPlan.appliedSession
    if (!resetPlan.values) {
      return
    }
    reset(resetPlan.values)
  }, [open, accountId, initialValues, reset])

  const appliedInstitutionId = useRef(selectedInstitutionId)
  useEffect(() => {
    if (
      !open ||
      !selectedInstitutionId ||
      appliedInstitutionId.current === selectedInstitutionId
    ) {
      return
    }
    appliedInstitutionId.current = selectedInstitutionId
    if (selectedInstitutionId !== institutionId) {
      setValue("institutionId", selectedInstitutionId, {
        shouldValidate: true,
      })
    }
  }, [open, selectedInstitutionId, institutionId, setValue])

  useEffect(() => {
    if (!open || !lockType || isEdit || accountType !== "CASH") {
      return
    }
    if (!cashCurrencyMissing(cash, accountCurrency)) {
      return
    }
    const currentName = getValues("name")
    if (currentName && !currentName.startsWith("Efectivo")) {
      return
    }
    setValue("name", cashAccountNameFor(accountCurrency, defaultCurrency), {
      shouldValidate: false,
    })
  }, [
    open,
    lockType,
    isEdit,
    accountType,
    accountCurrency,
    defaultCurrency,
    cash,
    getValues,
    setValue,
  ])
}
