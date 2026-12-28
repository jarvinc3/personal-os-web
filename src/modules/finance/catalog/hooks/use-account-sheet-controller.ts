"use client"

import {
  useAccountSheetForm,
  type AccountSheetFormInput,
  type AccountSheetPrefill,
} from "@/src/modules/finance/catalog/hooks/use-account-sheet-form"
import {
  useAccountSheetInstitutionActions,
  type AccountSheetPicker,
} from "@/src/modules/finance/catalog/hooks/use-account-sheet-institutions"
import type { AccountFormValues } from "@/src/modules/finance/catalog/lib/account-form"
import {
  FINANCE_ACCOUNT_TYPE_LABEL,
  FINANCE_ACCOUNT_TYPES,
} from "@/src/modules/finance/shared/constants/catalog"
import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import { usePicker } from "@/src/shared/hooks/use-picker"

const TYPE_OPTIONS = FINANCE_ACCOUNT_TYPES.map((value) => ({
  value,
  label: FINANCE_ACCOUNT_TYPE_LABEL[value],
}))

export type { AccountSheetPrefill }

export type AccountSheetProps = AccountSheetFormInput & {
  pending?: boolean
  /** Basta con los últimos 4 dígitos: no se exige el número completo. */
  lastFourOnly?: boolean
  /** Alta desde una propuesta: entrega la cuenta creada, sin cerrar la hoja. */
  onCreated?: (account: FinanceAccount) => void
  /** Una propuesta nunca crea la cuenta de Efectivo. */
  excludeCash?: boolean
  /** Restringe los tipos de cuenta que se pueden crear (p. ej. solo inversión o ahorros). */
  allowedTypes?: readonly AccountFormValues["type"][]
  /** Una hoja anidada en otra no puede pisar el `?picker=` del padre. */
  pickerMode?: "route" | "local"
}

export function accountTypeOptions(
  excludeCash: boolean,
  allowedTypes?: readonly AccountFormValues["type"][]
): { value: AccountFormValues["type"]; label: string }[] {
  return TYPE_OPTIONS.filter((option) => {
    if (excludeCash && option.value === "CASH") {
      return false
    }
    if (allowedTypes && !allowedTypes.includes(option.value)) {
      return false
    }
    return true
  })
}

export function useAccountSheetController(props: AccountSheetProps) {
  const { pickerMode = "route" } = props
  const { picker, openPicker, closeHandlerFor } = usePicker<AccountSheetPicker>(
    "none",
    { mode: pickerMode }
  )
  const form = useAccountSheetForm(props)
  const institutionActions = useAccountSheetInstitutionActions({
    availableInstitutions: form.availableInstitutions,
    isEdit: form.isEdit,
    setValue: form.setValue,
    openPicker,
    closeHandlerFor,
    setCreatedInstitution: form.setCreatedInstitution,
  })
  const { preview } = form

  return {
    control: form.control,
    errors: form.errors,
    handleSubmit: form.handleSubmit,
    setValue: form.setValue,
    trigger: form.trigger,
    requestOpenChange: form.requestOpenChange,
    discardChangesDialog: form.discardChangesDialog,
    picker,
    openPicker,
    closeHandlerFor,
    isEdit: form.isEdit,
    hasInstitutions: form.hasInstitutions,
    institutions: form.availableInstitutions,
    display: preview.display,
    previewAccount: preview.previewAccount,
    accountType: preview.accountType,
    accountCurrency: preview.accountCurrency,
    selectedInstitution: preview.selectedInstitution,
    institutionId: preview.institutionId,
    changeType: institutionActions.changeType,
    selectInstitution: institutionActions.selectInstitution,
    openInstitutionPicker: institutionActions.openInstitutionPicker,
    handleInstitutionCreated: institutionActions.handleInstitutionCreated,
  }
}
