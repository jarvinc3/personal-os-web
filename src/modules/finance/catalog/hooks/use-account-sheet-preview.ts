"use client"

import { useWatch } from "react-hook-form"
import type { Control } from "react-hook-form"

import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import type { AccountFormValues } from "@/src/modules/finance/catalog/lib/account-form"
import {
  accountLastFour,
  buildAccountPreview,
} from "@/src/modules/finance/catalog/lib/account-preview"

export type AccountSheetPreview = {
  display: FinanceMoneyDisplay
  previewAccount: FinanceAccount
  accountType: AccountFormValues["type"]
  accountCurrency: string
  accountNumber: string
  initialBalance: string
  institutionId: string
  selectedInstitution: FinanceInstitution | null
  lastFour: string | null
}

export function useAccountSheetPreview({
  control,
  account,
  isEdit,
  institutions,
}: {
  control: Control<AccountFormValues>
  account: FinanceAccount | null
  isEdit: boolean
  institutions: FinanceInstitution[]
}): AccountSheetPreview {
  const accountType = useWatch({ control, name: "type" })
  const accountName = useWatch({ control, name: "name" })
  const accountColor = useWatch({ control, name: "color" })
  const accountCurrency = useWatch({ control, name: "currency" })
  const accountNumber = useWatch({ control, name: "accountNumber" })
  const initialBalance = useWatch({ control, name: "initialBalance" })
  const institutionId = useWatch({ control, name: "institutionId" })
  const selectedInstitution =
    institutions.find((item) => item.id === institutionId) ?? null
  const { config, formatLocale } = useFinanceEnabled()
  const values = {
    name: accountName,
    type: accountType,
    currency: accountCurrency,
    color: accountColor,
    accountNumber,
    initialBalance,
  }
  return {
    display: {
      currency: config.baseCurrency,
      showCents: config.display.showCents,
      compactNumbers: config.display.compactNumbers,
      locale: formatLocale,
    },
    previewAccount: buildAccountPreview({
      account,
      isEdit,
      values,
      institution: selectedInstitution,
    }),
    accountType,
    accountCurrency,
    accountNumber,
    initialBalance,
    institutionId,
    selectedInstitution,
    lastFour: accountLastFour(values, account),
  }
}
