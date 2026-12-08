"use client"

import { useEffect } from "react"
import type { UseFormGetValues, UseFormSetValue } from "react-hook-form"

import type { LoanWizardValues } from "@/src/modules/finance/loans/lib/loan-form"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

type LoanWizardDefaultsInput = {
  accounts: readonly FinanceAccount[]
  accountsReady: boolean
  institutions: readonly FinanceInstitution[]
  institutionsReady: boolean
  currency: string | undefined
  getValues: UseFormGetValues<LoanWizardValues>
  setValue: UseFormSetValue<LoanWizardValues>
}

/** Fills the first institution and account, and drops a disbursement from another currency. */
export function useLoanWizardDefaults({
  accounts,
  accountsReady,
  institutions,
  institutionsReady,
  currency,
  getValues,
  setValue,
}: LoanWizardDefaultsInput): void {
  useEffect(() => {
    if (!institutionsReady) {
      return
    }
    const current = getValues("institutionId")
    if (current !== CATALOG_NONE) {
      return
    }
    const first = institutions[0]?.id
    if (first) {
      setValue("institutionId", first, { shouldValidate: true })
    }
  }, [institutions, institutionsReady, getValues, setValue])

  useEffect(() => {
    if (!accountsReady) {
      return
    }
    if (getValues("accountId") !== CATALOG_NONE) {
      return
    }
    const first = accounts.find((account) => account.isActive)?.id
    if (first) {
      setValue("accountId", first, { shouldValidate: true })
    }
  }, [accounts, accountsReady, getValues, setValue])

  useEffect(() => {
    const chosen = getValues("disbursementAccountId")
    if (!chosen || chosen === CATALOG_NONE) {
      return
    }
    const account = accounts.find((item) => item.id === chosen)
    if (account && account.currency !== currency) {
      setValue("disbursementAccountId", CATALOG_NONE, {
        shouldValidate: true,
      })
    }
  }, [accounts, currency, getValues, setValue])
}
