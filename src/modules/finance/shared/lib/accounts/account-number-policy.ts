import type {
  FinanceAccountType,
  FinanceInstitutionType,
} from "@/src/modules/finance/shared/constants/catalog"

export type AccountNumberPolicy = {
  requiredOnCreate: boolean
  isReference: boolean
  label: string
  requiredMessage: string
  invalidMessage: string
  optionalDescription: string
}

export type AccountNumberPolicyInput = {
  accountType: FinanceAccountType
  institutionType?: FinanceInstitutionType | null
}

const NUMBER_LABEL = "Número de cuenta"
const NUMBER_REQUIRED_MESSAGE = "Número de cuenta obligatorio (4 a 34 dígitos)"
const NUMBER_INVALID_MESSAGE = "Número de cuenta: 4 a 34 dígitos"

/** El contrato del back deja el número opcional en inversión y billeteras. */
export function accountNumberPolicy({
  accountType,
  institutionType,
}: AccountNumberPolicyInput): AccountNumberPolicy {
  if (accountType === "INVESTMENT") {
    return {
      requiredOnCreate: false,
      isReference: true,
      label: "Referencia",
      requiredMessage: "Referencia obligatoria (4 a 34 dígitos)",
      invalidMessage: "Referencia: 4 a 34 dígitos",
      optionalDescription: "La referencia es opcional.",
    }
  }
  if (accountType === "CASH") {
    return {
      requiredOnCreate: false,
      isReference: false,
      label: NUMBER_LABEL,
      requiredMessage: NUMBER_REQUIRED_MESSAGE,
      invalidMessage: NUMBER_INVALID_MESSAGE,
      optionalDescription: "El efectivo no usa número de cuenta.",
    }
  }
  if (institutionType === "digital_wallet") {
    return {
      requiredOnCreate: false,
      isReference: false,
      label: NUMBER_LABEL,
      requiredMessage: NUMBER_REQUIRED_MESSAGE,
      invalidMessage: NUMBER_INVALID_MESSAGE,
      optionalDescription: "El número de cuenta es opcional.",
    }
  }
  return {
    requiredOnCreate: true,
    isReference: false,
    label: NUMBER_LABEL,
    requiredMessage: NUMBER_REQUIRED_MESSAGE,
    invalidMessage: NUMBER_INVALID_MESSAGE,
    optionalDescription: "El número de cuenta es obligatorio.",
  }
}

/** La cuenta nace como inversión en un fondo o casa de bolsa. */
export function defaultAccountTypeForInstitution(
  institutionType?: FinanceInstitutionType | null
): FinanceAccountType {
  return institutionType === "broker" ? "INVESTMENT" : "CHECKING"
}
