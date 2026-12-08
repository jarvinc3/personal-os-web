"use client"

import { useEffect, useRef } from "react"
import type { UseFormSetValue } from "react-hook-form"

import {
  institutionAccountOptions,
  type CardFormValues,
} from "@/src/modules/finance/cards/lib/card-form"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"

type CardInstitutionSyncInput = {
  accounts: readonly FinanceAccount[]
  institutionId: string
  accountId: string
  selectedInstitutionId: string | undefined
  setValue: UseFormSetValue<CardFormValues>
}

/**
 * Keeps the account tied to its own institution and applies the institution
 * chosen outside the form without resetting the rest of the values.
 */
export function useCardInstitutionSync({
  accounts,
  institutionId,
  accountId,
  selectedInstitutionId,
  setValue,
}: CardInstitutionSyncInput): void {
  useEffect(() => {
    if (accountId === CATALOG_NONE) {
      return
    }
    const accountIsOffered = institutionAccountOptions(
      accounts,
      institutionId
    ).some((account) => account.id === accountId)
    if (!accountIsOffered) {
      setValue("accountId", CATALOG_NONE)
    }
  }, [accounts, accountId, institutionId, setValue])

  const appliedInstitutionId = useRef(selectedInstitutionId)
  useEffect(() => {
    if (
      !selectedInstitutionId ||
      appliedInstitutionId.current === selectedInstitutionId
    ) {
      return
    }
    appliedInstitutionId.current = selectedInstitutionId
    if (selectedInstitutionId === institutionId) {
      return
    }
    setValue("institutionId", selectedInstitutionId, {
      shouldValidate: true,
      shouldDirty: true,
    })
    setValue("accountId", CATALOG_NONE, { shouldValidate: true })
  }, [selectedInstitutionId, institutionId, setValue])
}
