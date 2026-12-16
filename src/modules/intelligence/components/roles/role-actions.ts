import { ShieldCheck, Sparkles, UserRound, type LucideIcon } from "lucide-react"

import type { AiRole } from "@/src/modules/intelligence/types/intelligence.types"
import { ROLE_LABELS } from "@/src/modules/intelligence/lib/roles/role-change"
import type { RowAction } from "@/src/shared/components/lists/row-actions"

const ROLE_ICONS: Record<AiRole, LucideIcon> = {
  USER: UserRound,
  CONTRIBUTOR: Sparkles,
  ADMIN: ShieldCheck,
}

type RoleActionsInput = {
  selectedRole: AiRole
  disabled: boolean
  onSelectRole: (role: AiRole) => void
}

/** Los roles disponibles para una cuenta, con el actual deshabilitado. */
export function buildRoleActions({
  selectedRole,
  disabled,
  onSelectRole,
}: RoleActionsInput): RowAction[] {
  return (Object.keys(ROLE_LABELS) as AiRole[]).map((role) => ({
    id: `role-${role.toLowerCase()}`,
    label: ROLE_LABELS[role],
    icon: ROLE_ICONS[role],
    disabled: disabled || selectedRole === role,
    onSelect: () => onSelectRole(role),
  }))
}
