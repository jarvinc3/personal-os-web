import type { AiRoleRow } from "@/src/modules/intelligence/types/intelligence.types"

/** Display name of a role row, with the email as fallback. */
export function roleAccountName(account: AiRoleRow): string {
  return account.fullName || account.email
}
