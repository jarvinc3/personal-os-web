"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMemo } from "react"
import { useForm } from "react-hook-form"

import {
  CATALOG_NONE,
  FINANCE_ACCOUNT_TYPE_LABEL,
  FINANCE_ACCOUNT_TYPES,
} from "@/src/modules/finance/shared/constants/catalog"
import { useDiscardChanges } from "@/src/modules/finance/shared/hooks/forms/use-discard-changes"
import type {
  FinanceAccount,
  FinanceCashSummary,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  accountSchemaFor,
  type AccountFormValues,
} from "@/src/modules/finance/catalog/lib/account-form"
import { useAccountSheetEffects } from "@/src/modules/finance/catalog/hooks/use-account-sheet-effects"
import { useAccountSheetPreview } from "@/src/modules/finance/catalog/hooks/use-account-sheet-preview"
import { usePicker } from "@/src/shared/hooks/use-picker"

const TYPE_OPTIONS = FINANCE_ACCOUNT_TYPES.map((value) => ({
  value,
  label: FINANCE_ACCOUNT_TYPE_LABEL[value],
}))

export type AccountSheetPrefill = {
  name?: string
  type?: AccountFormValues["type"]
  currency?: string
  lastFour?: string
}

export type AccountSheetProps = {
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
  pending?: boolean
  /** Valores del correo para el alta desde una propuesta. */
  prefill?: AccountSheetPrefill
  /** Basta con los últimos 4 dígitos: no se exige el número completo. */
  lastFourOnly?: boolean
  /** Alta desde una propuesta: entrega la cuenta creada, sin cerrar la hoja. */
  onCreated?: (account: FinanceAccount) => void
  /** Institución elegida fuera de la hoja; se sincroniza sin perder el resto. */
  selectedInstitutionId?: string
  /** Una propuesta nunca crea la cuenta de Efectivo. */
  excludeCash?: boolean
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

export function accountTypeOptions(
  excludeCash: boolean
): { value: AccountFormValues["type"]; label: string }[] {
  if (!excludeCash) {
    return TYPE_OPTIONS
  }
  return TYPE_OPTIONS.filter((option) => option.value !== "CASH")
}

export function useAccountSheetController({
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
}: AccountSheetProps) {
  const isEdit = Boolean(account)
  const hasInstitutions = institutions.length > 0
  const resolvedDefaultInstitutionId =
    defaultInstitutionId ?? institutions[0]?.id ?? CATALOG_NONE
  const accountResolver = useMemo(
    () => zodResolver(accountSchemaFor({ isEdit })),
    [isEdit]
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
    institutions,
  })
  const { picker, openPicker, closeHandlerFor } = usePicker<
    "none" | "institution" | "currency"
  >("none")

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
    control,
    errors,
    handleSubmit,
    setValue,
    isEdit,
    hasInstitutions,
    display: preview.display,
    previewAccount: preview.previewAccount,
    accountType: preview.accountType,
    accountCurrency: preview.accountCurrency,
    selectedInstitution: preview.selectedInstitution,
    institutionId: preview.institutionId,
    changeType,
    trigger,
    picker,
    openPicker,
    closeHandlerFor,
    requestOpenChange,
    discardChangesDialog,
  }
}
