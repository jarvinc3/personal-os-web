"use client"

import { useAiRoles } from "@/src/modules/intelligence/hooks/use-ai-roles"
import { roleChange } from "@/src/modules/intelligence/role-change"
import type {
  AiRole,
  AiRoleRow,
} from "@/src/modules/intelligence/types/intelligence.types"
import { useState } from "react"

type RoleChangeRequest = {
  account: AiRoleRow
  role: AiRole
}

/** Role list, pending change and its confirmation. */
export function useAdminRoles() {
  const { rolesQuery, updateRoleMutation } = useAiRoles()
  const [request, setRequest] = useState<RoleChangeRequest | null>(null)
  const change = request
    ? roleChange({ currentRole: request.account.role, nextRole: request.role })
    : null

  function onSelectRole(account: AiRoleRow, role: AiRole) {
    if (role === account.role) {
      return
    }
    setRequest({ account, role })
  }

  function onOpenChange(open: boolean) {
    if (!open && !updateRoleMutation.isPending) {
      setRequest(null)
    }
  }

  function onConfirm() {
    if (!request) {
      return
    }
    updateRoleMutation.mutate(
      { userId: request.account.id, role: request.role },
      { onSettled: () => setRequest(null) }
    )
  }

  return {
    query: rolesQuery,
    request,
    change,
    pending: updateRoleMutation.isPending,
    onSelectRole,
    onOpenChange,
    onConfirm,
    retry: () => void rolesQuery.refetch(),
  }
}

export type AdminRolesState = ReturnType<typeof useAdminRoles>
