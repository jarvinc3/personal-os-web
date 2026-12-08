"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import {
  useFieldArray,
  useForm,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormHandleSubmit,
  type UseFormSetValue,
  type UseFormTrigger,
} from "react-hook-form"

import { useCardInstitutionSync } from "@/src/modules/finance/cards/hooks/use-card-institution-sync"
import {
  cardSchema,
  institutionAccountOptions,
  type CardFormValues,
} from "@/src/modules/finance/cards/lib/card-form"
import {
  buildCardFormPreview,
  type CardFormPreview,
} from "@/src/modules/finance/cards/lib/card-form-preview"
import {
  emptyBalanceRow,
  toCardFormValues,
  type CardFormPrefill,
} from "@/src/modules/finance/cards/lib/card-form-values"
import { nextUnusedCurrency } from "@/src/modules/finance/shared/lib/catalog/catalog-payloads"
import { buildFinanceCurrencyOptions } from "@/src/modules/finance/shared/lib/currency/finance-currency"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

type CardFormModelInput = {
  card: FinanceCard | null
  institutions: readonly FinanceInstitution[]
  accounts: readonly FinanceAccount[]
  defaultCurrency: string
  defaultInstitutionId: string | undefined
  prefill: CardFormPrefill
  selectedInstitutionId: string | undefined
  isPending: boolean
}

export type CardFormModel = {
  control: Control<CardFormValues>
  errors: FieldErrors<CardFormValues>
  trigger: UseFormTrigger<CardFormValues>
  handleSubmit: UseFormHandleSubmit<CardFormValues>
  setValue: UseFormSetValue<CardFormValues>
  balanceRows: { id: string }[]
  balances: CardFormValues["balances"]
  cardType: CardFormValues["type"]
  canAddCurrency: boolean
  onAddBalance: () => void
  onRemoveBalance: (index: number) => void
  selectedInstitution: FinanceInstitution | null
  institutionId: string
  accountId: string
  institutionAccounts: FinanceAccount[]
  hasInstitutions: boolean
  preview: CardFormPreview
  canSave: boolean
}

export function useCardFormModel({
  card,
  institutions,
  accounts,
  defaultCurrency,
  defaultInstitutionId,
  prefill,
  selectedInstitutionId,
  isPending,
}: CardFormModelInput): CardFormModel {
  const { config: financeConfig } = useFinanceEnabled()
  const resolvedDefaultInstitutionId =
    defaultInstitutionId ?? institutions[0]?.id ?? ""
  const {
    control,
    handleSubmit,
    setValue,
    trigger,
    formState: { errors, isDirty },
  } = useForm<CardFormValues>({
    mode: "onTouched",
    resolver: zodResolver(cardSchema),
    defaultValues: toCardFormValues({
      card,
      defaultCurrency,
      defaultInstitutionId: resolvedDefaultInstitutionId,
      prefill,
    }),
  })

  const {
    fields: balanceRows,
    append: appendBalance,
    remove: removeBalance,
  } = useFieldArray({ control, name: "balances" })

  const cardType = useWatch({ control, name: "type" })
  const institutionId = useWatch({ control, name: "institutionId" })
  const accountId = useWatch({ control, name: "accountId" })
  const balances = useWatch({ control, name: "balances" }) ?? []
  const cardName = useWatch({ control, name: "name" })
  const cardNetwork = useWatch({ control, name: "network" })
  const cardColor = useWatch({ control, name: "color" })
  const lastFour = useWatch({ control, name: "lastFour" })
  const formValues = useWatch({ control })

  const selectedInstitution =
    institutions.find((item) => item.id === institutionId) ?? null
  const institutionAccounts = institutionAccountOptions(accounts, institutionId)
  const hasInstitutions = institutions.length > 0

  useCardInstitutionSync({
    accounts,
    institutionId,
    accountId,
    selectedInstitutionId,
    setValue,
  })

  const allowedCurrencies = buildFinanceCurrencyOptions(
    defaultCurrency,
    financeConfig.trackedCurrencies
  )
  const usedCurrencies = balances.map((row) => row.currency)
  const canAddCurrency = allowedCurrencies.some(
    (code) => !usedCurrencies.some((used) => used.toUpperCase() === code)
  )
  const preview = buildCardFormPreview({
    card,
    type: cardType,
    institution: selectedInstitution,
    accountId,
    name: cardName,
    network: cardNetwork,
    lastFour,
    color: cardColor,
    balances,
    defaultCurrency,
  })

  return {
    control,
    errors,
    trigger,
    handleSubmit,
    setValue,
    balanceRows,
    balances,
    cardType,
    canAddCurrency,
    onAddBalance: () => {
      appendBalance(
        emptyBalanceRow(
          nextUnusedCurrency(
            balances.map((row) => row.currency),
            defaultCurrency,
            financeConfig.trackedCurrencies
          )
        )
      )
    },
    onRemoveBalance: removeBalance,
    selectedInstitution,
    institutionId,
    accountId,
    institutionAccounts,
    hasInstitutions,
    preview,
    canSave:
      !isPending &&
      (card
        ? isDirty
        : cardSchema.safeParse(formValues).success && hasInstitutions),
  }
}
