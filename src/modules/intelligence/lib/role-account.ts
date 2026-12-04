import type { AiRoleRow } from "@/src/modules/intelligence/types/intelligence.types"

export function roleAccountName(account: AiRoleRow): string {
  return account.fullName || account.email
}
