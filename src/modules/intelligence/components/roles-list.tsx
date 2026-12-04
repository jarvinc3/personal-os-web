"use client"

import { RoleRow } from "@/src/modules/intelligence/components/role-row"
import type { AdminRolesState } from "@/src/modules/intelligence/hooks/use-admin-roles"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { AlertCircle, RefreshCw, UserRound } from "lucide-react"

type RolesListProps = {
  roles: AdminRolesState
}

/** Loading, failed and empty states of the roles list, or its rows. */
export function RolesList({ roles }: RolesListProps) {
  if (roles.query.isPending) {
    return (
      <div className="flex flex-col gap-2 p-2" aria-label="Cargando roles">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
    )
  }

  if (roles.query.isError) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <AlertCircle aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>No se pudieron cargar los roles</EmptyTitle>
          <EmptyDescription>
            Verifica tu acceso de administrador e inténtalo otra vez.
          </EmptyDescription>
        </EmptyHeader>
        <Button type="button" onClick={roles.retry}>
          <RefreshCw aria-hidden="true" /> Reintentar
        </Button>
      </Empty>
    )
  }

  const accounts = roles.query.data ?? []

  if (!accounts.length) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <UserRound aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>No hay cuentas para mostrar</EmptyTitle>
          <EmptyDescription>Los usuarios aparecerán aquí.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <>
      {accounts.map((account, index) => (
        <RoleRow
          key={account.id}
          account={account}
          selectedRole={
            roles.request?.account.id === account.id
              ? roles.request.role
              : account.role
          }
          isLast={index === accounts.length - 1}
          disabled={roles.pending}
          onSelectRole={(role) => roles.onSelectRole(account, role)}
        />
      ))}
    </>
  )
}
