"use client"

import { roleAccountName } from "@/src/modules/intelligence/lib/roles/role-account"
import { ROLE_LABELS } from "@/src/modules/intelligence/lib/roles/role-change"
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
  ItemValue,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"
import { UserRound } from "lucide-react"

type RoleRowProps = {
  account: AiRoleRow
  selectedRole: AiRole
  isLast: boolean
}

export function RoleRow({ account, selectedRole, isLast }: RoleRowProps) {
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
        <ItemDescription className="truncate text-xs md:hidden">
          {`${account.email} · ${ROLE_LABELS[selectedRole]}`}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <ItemValue className="hidden max-w-[16rem] truncate text-xs md:block">
          {`${account.email} · ${ROLE_LABELS[selectedRole]}`}
        </ItemValue>
      </ItemActions>
    </Item>
  )
}
