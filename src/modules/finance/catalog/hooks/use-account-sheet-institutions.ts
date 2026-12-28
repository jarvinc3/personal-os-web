"use client"

import { useMemo, useState } from "react"
import type { UseFormSetValue } from "react-hook-form"

import type { AccountFormValues } from "@/src/modules/finance/catalog/lib/account-form"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { defaultAccountTypeForInstitution } from "@/src/modules/finance/shared/lib/accounts/account-number-policy"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"

export type AccountSheetPicker =
  "none" | "institution" | "currency" | "institutionCreate"

/** La institución recién creada cuenta de inmediato, sin esperar a la recarga. */
export function useAvailableInstitutions(institutions: FinanceInstitution[]) {
  const [createdInstitution, setCreatedInstitution] =
    useState<FinanceInstitution | null>(null)
  const availableInstitutions = useMemo(() => {
    if (
      !createdInstitution ||
      institutions.some((item) => item.id === createdInstitution.id)
    ) {
      return institutions
    }
    return [...institutions, createdInstitution]
  }, [createdInstitution, institutions])
  return {
    availableInstitutions,
    hasInstitutions: availableInstitutions.length > 0,
    setCreatedInstitution,
  }
}

type UseAccountSheetInstitutionActionsInput = {
  availableInstitutions: FinanceInstitution[]
  isEdit: boolean
  setValue: UseFormSetValue<AccountFormValues>
  openPicker: (next: AccountSheetPicker) => void
  closeHandlerFor: (current: "institutionCreate") => (isOpen: boolean) => void
  setCreatedInstitution: (institution: FinanceInstitution) => void
}

export function useAccountSheetInstitutionActions({
  availableInstitutions,
  isEdit,
  setValue,
  openPicker,
  closeHandlerFor,
  setCreatedInstitution,
}: UseAccountSheetInstitutionActionsInput) {
  /**
   * Cash lives in the system Efectivo institution, so switching to it drops any
   * bank the user had picked instead of discarding it silently on submit.
   */
  function changeType(next: AccountFormValues["type"]) {
    setValue("type", next)
    if (next === "CASH") {
      setValue("institutionId", CATALOG_NONE, { shouldValidate: true })
    }
  }

  function applyInstitutionSelection(
    institutionId: string,
    institution: FinanceInstitution | null
  ) {
    setValue("institutionId", institutionId, { shouldValidate: true })
    if (!isEdit && institution?.type === "broker") {
      setValue("type", defaultAccountTypeForInstitution(institution.type), {
        shouldValidate: true,
      })
    }
  }

  function selectInstitution(institutionId: string) {
    applyInstitutionSelection(
      institutionId,
      availableInstitutions.find((item) => item.id === institutionId) ?? null
    )
  }

  function openInstitutionPicker() {
    openPicker(
      availableInstitutions.length > 0 ? "institution" : "institutionCreate"
    )
  }

  function handleInstitutionCreated(institution: FinanceInstitution) {
    setCreatedInstitution(institution)
    applyInstitutionSelection(institution.id, institution)
    closeHandlerFor("institutionCreate")(false)
  }

  return {
    changeType,
    selectInstitution,
    openInstitutionPicker,
    handleInstitutionCreated,
  }
}
