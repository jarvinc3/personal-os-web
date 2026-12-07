"use client"

import { useEffect } from "react"
import type { UseFormSetValue } from "react-hook-form"

import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import type { LoanFormValues } from "@/src/modules/finance/loans/lib/loan-form"

export function useLoanAccountSync({
  accounts,
  selectedAccountId,
  selectedInstitutionId,
  setValue,
}: {
  accounts: readonly FinanceAccount[]
  selectedAccountId: string
  selectedInstitutionId: string
  setValue: UseFormSetValue<LoanFormValues>
}) {
  useEffect(() => {
    const accountStillValid = accounts.some(
      (item) =>
        item.id === selectedAccountId &&
        item.isActive &&
        (selectedInstitutionId === CATALOG_NONE ||
          item.institutionId === selectedInstitutionId)
    )
    if (selectedAccountId !== CATALOG_NONE && !accountStillValid) {
      setValue("accountId", CATALOG_NONE)
    }
  }, [accounts, selectedAccountId, selectedInstitutionId, setValue])
}
