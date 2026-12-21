import { categoryTypeForTransaction } from "@/src/modules/finance/shared/lib/catalog/category-tree"
import type { FinanceCategoryType } from "@/src/modules/finance/shared/types/entities.types"
import type { MovementType } from "@/src/modules/finance/transactions/lib/transaction/transaction-form-values"

export function resolveCategoryType(type: MovementType): FinanceCategoryType {
  const categoryType = categoryTypeForTransaction(type)
  if (!categoryType) {
    throw new Error(`Tipo de movimiento sin categoría: ${type}`)
  }
  return categoryType
}

export function transactionCta({
  isEdit,
  type,
}: {
  isEdit: boolean
  type: MovementType
}): string {
  if (isEdit) {
    return "Guardar"
  }
  return type === "CREDIT" ? "Registrar ingreso" : "Registrar gasto"
}

export function canSubmitTransaction({
  isSubmitting,
  formIsValid,
  isEdit,
  targetsReady,
  hasTargets,
  planningValid = true,
}: {
  isSubmitting: boolean
  formIsValid: boolean
  isEdit: boolean
  targetsReady: boolean
  hasTargets: boolean
  planningValid?: boolean
}): boolean {
  if (isSubmitting || !formIsValid || !planningValid) {
    return false
  }
  return isEdit || (targetsReady && hasTargets)
}
