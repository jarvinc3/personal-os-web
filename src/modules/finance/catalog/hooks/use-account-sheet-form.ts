"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMemo } from "react"
import { useForm } from "react-hook-form"

import { useAccountSheetEffects } from "@/src/modules/finance/catalog/hooks/use-account-sheet-effects"
import { useAvailableInstitutions } from "@/src/modules/finance/catalog/hooks/use-account-sheet-institutions"
import { useAccountSheetPreview } from "@/src/modules/finance/catalog/hooks/use-account-sheet-preview"
import {
  accountSchemaFor,
  type AccountFormValues,
} from "@/src/modules/finance/catalog/lib/account-form"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { useDiscardChanges } from "@/src/modules/finance/shared/hooks/forms/use-discard-changes"
import type {
  FinanceAccount,
  FinanceCashSummary,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

export type AccountSheetPrefill = {
  name?: string
  type?: AccountFormValues["type"]
  currency?: string
  lastFour?: string
}

export type AccountSheetFormInput = {
  open: boolean
  onOpenChange: (open: boolean) => void
  account: FinanceAccount | null
  institutions: FinanceInstitution[]
  defaultCurrency: string
  defaultInstitutionId?: string
  defaultType?: AccountFormValues["type"]
  /** Inside Efectivo the type is fixed to CASH and the bank fields are hidden. */
  lockType?: boolean
  /** Cash summary, so a new currency offers the default "Efectivo <moneda>" name. */
  cash?: FinanceCashSummary
  /** Valores del correo para el alta desde una propuesta. */
  prefill?: AccountSheetPrefill
  /** Institución elegida fuera de la hoja; se sincroniza sin perder el resto. */
  selectedInstitutionId?: string
}

function toFormValues({
  account,
  defaultCurrency,
  defaultInstitutionId,
  defaultType,
  prefill,
}: {
  account: FinanceAccount | null
  defaultCurrency: string
  defaultInstitutionId: string
  defaultType: AccountFormValues["type"]
  prefill: AccountSheetPrefill
}): AccountFormValues {
  const type = account?.type ?? prefill.type ?? defaultType
  return {
    name: account?.name ?? prefill.name ?? "",
    type,
    currency: account?.currency ?? prefill.currency ?? defaultCurrency,
    institutionId:
      account?.institutionId ??
      (type === "CASH" ? CATALOG_NONE : defaultInstitutionId),
    accountNumber: account ? "" : (prefill.lastFour ?? ""),
    color: account?.color ?? "",
    initialBalance: "",
    isDefaultForInstitution: account?.isDefaultForInstitution ?? false,
  }
}

export function useAccountSheetForm({
  open,
  onOpenChange,
  account,
  institutions,
  defaultCurrency,
  defaultInstitutionId,
  defaultType = "CHECKING",
  lockType = false,
  cash,
  prefill = {},
  selectedInstitutionId,
}: AccountSheetFormInput) {
  const isEdit = Boolean(account)
  const { availableInstitutions, hasInstitutions, setCreatedInstitution } =
    useAvailableInstitutions(institutions)
  const resolvedDefaultInstitutionId =
    defaultInstitutionId ?? availableInstitutions[0]?.id ?? CATALOG_NONE
  const accountResolver = useMemo(
    () =>
      zodResolver(
        accountSchemaFor({ isEdit, institutions: availableInstitutions })
      ),
    [isEdit, availableInstitutions]
  )
  const initialValues = useMemo(
    () =>
      toFormValues({
        account,
        defaultCurrency,
        defaultInstitutionId: resolvedDefaultInstitutionId,
        defaultType,
        prefill,
      }),
    [
      account,
      defaultCurrency,
      resolvedDefaultInstitutionId,
      defaultType,
      prefill,
    ]
  )

  const form = useForm<AccountFormValues>({
    resolver: accountResolver,
    defaultValues: initialValues,
  })
  const {
    control,
    handleSubmit,
    setValue,
    trigger,
    formState: { errors, isDirty },
  } = form

  const { requestOpenChange, discardChangesDialog } = useDiscardChanges({
    isDirty,
    onOpenChange,
  })
  const preview = useAccountSheetPreview({
    control,
    account,
    isEdit,
    institutions: availableInstitutions,
  })

  useAccountSheetEffects({
    open,
    accountId: account?.id ?? null,
    initialValues,
    form,
    selectedInstitutionId,
    institutionId: preview.institutionId,
    lockType,
    isEdit,
    accountType: preview.accountType,
    accountCurrency: preview.accountCurrency,
    defaultCurrency,
    cash,
  })

  return {
    isEdit,
    availableInstitutions,
    hasInstitutions,
    setCreatedInstitution,
    control,
    errors,
    handleSubmit,
    setValue,
    trigger,
    requestOpenChange,
    discardChangesDialog,
    preview,
  }
}
