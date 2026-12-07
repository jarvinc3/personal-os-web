import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import type { AccountFormValues } from "@/src/modules/finance/catalog/lib/account-form"

export type AccountPreviewValues = {
  name: string
  type: AccountFormValues["type"]
  currency: string
  color: string
  accountNumber: string
  initialBalance: string
}

export function accountLastFour(
  values: AccountPreviewValues,
  account: FinanceAccount | null
): string | null {
  const digits = values.accountNumber.replace(/\D/g, "").slice(-4)
  return digits || (account?.accountNumberLast4 ?? null)
}

export function buildAccountPreview({
  account,
  isEdit,
  values,
  institution,
}: {
  account: FinanceAccount | null
  isEdit: boolean
  values: AccountPreviewValues
  institution: FinanceInstitution | null
}): FinanceAccount {
  const balance = isEdit
    ? (account?.balance ?? "0")
    : values.initialBalance.trim() || "0"
  const lastFour = accountLastFour(values, account)
  return {
    id: account?.id ?? "preview",
    institutionId: institution?.id ?? null,
    institutionName: institution?.name ?? null,
    institutionLogoUrl: institution?.logoUrl ?? null,
    name: values.name.trim() || "Nueva cuenta",
    type: values.type,
    currency: values.currency,
    accountNumberLast4: values.type === "CASH" ? null : lastFour,
    balance,
    earmarkedAmount: "0",
    freeBalance: balance,
    color: values.color || null,
    isActive: true,
    createdAt: account?.createdAt ?? "",
    updatedAt: account?.updatedAt ?? "",
  }
}
