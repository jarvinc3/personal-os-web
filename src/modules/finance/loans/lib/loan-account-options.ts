import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

export function pickerInstitutionsFor(
  institutions: FinanceInstitution[],
  selectedInstitutionId: string
): FinanceInstitution[] {
  if (selectedInstitutionId === CATALOG_NONE) {
    return institutions
  }
  return institutions.filter((item) => item.id === selectedInstitutionId)
}

export function paymentAccountsFor(
  accounts: FinanceAccount[],
  selectedInstitutionId: string
): FinanceAccount[] {
  return accounts.filter(
    (item) =>
      item.isActive &&
      (selectedInstitutionId === CATALOG_NONE ||
        item.institutionId === selectedInstitutionId)
  )
}
