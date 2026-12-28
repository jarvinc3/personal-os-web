import type {
  FinanceAccountType,
  FinanceInstitutionType,
} from "@/src/modules/finance/shared/constants/catalog"
import { accountNumberPolicy } from "@/src/modules/finance/shared/lib/accounts/account-number-policy.ts"
import type { PayloadResult } from "@/src/modules/finance/shared/lib/catalog/catalog-fields.ts"
import {
  digitsOnly,
  optionalId,
  optionalTrimmed,
  optionalUpdateField,
} from "@/src/modules/finance/shared/lib/catalog/catalog-fields.ts"

export type CreateAccountBody = {
  name: string
  type: FinanceAccountType
  institutionId?: string
  accountNumber?: string
  /** Solo los últimos 4, sin número completo (endpoints nativos). */
  accountNumberLast4?: string
  currency?: string
  color?: string | null
  isDefaultForInstitution?: boolean
}

type AccountNumberFields = {
  accountNumber?: string
  accountNumberLast4?: string
}

function accountInstitution(input: {
  type: FinanceAccountType
  institutionId?: string
}): PayloadResult<string | undefined> {
  // Cash always lives in the system "Efectivo"; the API rejects any other
  // institution, so the form must not send one.
  if (input.type === "CASH") {
    return { ok: true, body: undefined }
  }
  const institutionId = optionalId(input.institutionId)
  if (!institutionId) {
    return { ok: false, error: "La cuenta necesita una institución" }
  }
  return { ok: true, body: institutionId }
}

function accountNumberFields(
  input: {
    type: FinanceAccountType
    accountNumber?: string
  },
  options: {
    isUpdate: boolean
    lastFourOnly: boolean
    institutionType?: FinanceInstitutionType | null
  }
): PayloadResult<AccountNumberFields> {
  const accountNumber = digitsOnly(input.accountNumber)
  if (input.type === "CASH") {
    return accountNumber
      ? { ok: false, error: "El efectivo no usa número de cuenta" }
      : { ok: true, body: {} }
  }
  const policy = accountNumberPolicy({
    accountType: input.type,
    institutionType: options.institutionType,
  })
  if (accountNumber.length === 0) {
    if (options.isUpdate || !policy.requiredOnCreate) {
      return { ok: true, body: {} }
    }
    return { ok: false, error: policy.requiredMessage }
  }
  if (accountNumber.length < 4 || accountNumber.length > 34) {
    return { ok: false, error: policy.invalidMessage }
  }
  if (accountNumber.length === 4 && options.lastFourOnly && !options.isUpdate) {
    return { ok: true, body: { accountNumberLast4: accountNumber } }
  }
  return { ok: true, body: { accountNumber } }
}

function defaultForInstitutionField(
  input: { type: FinanceAccountType; isDefaultForInstitution?: boolean },
  isUpdate: boolean
): boolean | undefined {
  if (input.type === "CASH") {
    return undefined
  }
  if (input.isDefaultForInstitution) {
    return true
  }
  return isUpdate ? false : undefined
}

function accountOptionFields(
  input: {
    type: FinanceAccountType
    currency?: string
    color?: string
    isDefaultForInstitution?: boolean
  },
  isUpdate: boolean
): Pick<CreateAccountBody, "currency" | "color" | "isDefaultForInstitution"> {
  const currency = optionalTrimmed(input.currency)?.toUpperCase()
  const color = optionalUpdateField(optionalTrimmed(input.color), isUpdate)
  const isDefault = defaultForInstitutionField(input, isUpdate)
  return {
    ...(currency ? { currency } : {}),
    ...(color !== undefined ? { color } : {}),
    ...(isDefault !== undefined ? { isDefaultForInstitution: isDefault } : {}),
  }
}

export function buildCreateAccountBody(
  input: {
    name: string
    type: FinanceAccountType
    currency?: string
    institutionId?: string
    accountNumber?: string
    color?: string
    isDefaultForInstitution?: boolean
  },
  options?: {
    isUpdate?: boolean
    lastFourOnly?: boolean
    institutionType?: FinanceInstitutionType | null
  }
): PayloadResult<CreateAccountBody> {
  const name = input.name.trim()
  if (!name) {
    return { ok: false, error: "Nombre obligatorio" }
  }

  const institution = accountInstitution(input)
  if (!institution.ok) {
    return institution
  }

  const isUpdate = options?.isUpdate === true
  const numbers = accountNumberFields(input, {
    isUpdate,
    lastFourOnly: options?.lastFourOnly === true,
    institutionType: options?.institutionType,
  })
  if (!numbers.ok) {
    return numbers
  }

  return {
    ok: true,
    body: {
      name,
      type: input.type,
      ...(institution.body ? { institutionId: institution.body } : {}),
      ...numbers.body,
      ...accountOptionFields(input, isUpdate),
    },
  }
}
