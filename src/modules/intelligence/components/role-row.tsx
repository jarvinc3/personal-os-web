"use client"

import { roleAccountName } from "@/src/modules/intelligence/lib/role-account"
import { ROLE_LABELS } from "@/src/modules/intelligence/role-change"
import type {
  AiRole,
  AiRoleRow,
} from "@/src/modules/intelligence/types/intelligence.types"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"
import { UserRound } from "lucide-react"

type RoleRowProps = {
  account: AiRoleRow
  selectedRole: AiRole
  isLast: boolean
  disabled: boolean
  onSelectRole: (role: AiRole) => void
}

/** One account with its role selector. */
export function RoleRow({
  account,
  selectedRole,
  isLast,
  disabled,
  onSelectRole,
}: RoleRowProps) {
  return (
    <Item
      variant="plain"
      className={cn("pr-3", !isLast && "border-b border-border/60")}
    >
      <ItemMedia variant="icon">
        <UserRound />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{roleAccountName(account)}</ItemTitle>
        <ItemDescription className="truncate text-xs">
          {`${account.email} · ${ROLE_LABELS[account.role]}`}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <div className="flex flex-col items-end gap-1">
          <label className="sr-only" htmlFor={`role-${account.id}`}>
            Rol para {account.email}
          </label>
          <select
            id={`role-${account.id}`}
            className="h-9 rounded-md border border-input bg-background px-2 text-sm"
            value={selectedRole}
            disabled={disabled}
            onChange={(event) => onSelectRole(event.target.value as AiRole)}
          >
            {(Object.keys(ROLE_LABELS) as AiRole[]).map((role) => (
              <option key={role} value={role}>
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
        </div>
      </ItemActions>
    </Item>
  )
}
