"use client"

import type { AdminRolesState } from "@/src/modules/intelligence/hooks/use-admin-roles"
import { roleAccountName } from "@/src/modules/intelligence/lib/role-account"
import { ROLE_LABELS } from "@/src/modules/intelligence/role-change"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/src/shared/components/ui/alert-dialog"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { ShieldCheck, XIcon } from "lucide-react"

type RoleChangeDialogProps = {
  roles: AdminRolesState
}

/** Confirmation of a role change, with what the account gains or loses. */
export function RoleChangeDialog({ roles }: RoleChangeDialogProps) {
  const { request, change } = roles

  return (
    <AlertDialog open={request !== null} onOpenChange={roles.onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-muted text-muted-foreground">
            <ShieldCheck aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>
            ¿Cambiar a {request ? ROLE_LABELS[request.role] : ""} la cuenta de{" "}
            {request ? roleAccountName(request.account) : ""}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            El cambio se aplica de inmediato. Cancelar deja el rol como está.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {change && change.gains.length === 0 && change.loses.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            El rol no cambia lo que la cuenta puede hacer.
          </p>
        ) : null}
        {change && change.gains.length > 0 ? (
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-foreground">Podrá:</p>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
              {change.gains.map((capability) => (
                <li key={capability}>{capability}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {change && change.loses.length > 0 ? (
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-foreground">
              Dejará de poder:
            </p>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
              {change.loses.map((capability) => (
                <li key={capability}>{capability}</li>
              ))}
            </ul>
          </div>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={roles.pending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <Button disabled={roles.pending} onClick={roles.onConfirm}>
            {roles.pending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
            )}
            {roles.pending ? "Cambiando..." : "Cambiar rol"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
