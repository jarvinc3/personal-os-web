"use client"

import { WipeConfirmPasswordSection } from "@/src/modules/settings/components/sheets/wipe-confirm-password-section"
import type { ReauthPasswordControls } from "@/src/modules/settings/hooks/use-reauth-password"
import type { WipeRow } from "@/src/modules/settings/lib/wipe/wipe-branches"
import { FINANCE_BALANCES_BRANCH } from "@/src/modules/settings/types/wipe.types"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/src/shared/components/ui/alert-dialog"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { Trash2, XIcon } from "lucide-react"

type WipeDataConfirmDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  appliedRows: WipeRow[]
  balanceScopeLabel: string
  email: string
  pending: boolean
  password: ReauthPasswordControls
  onConfirm: () => void
}

export function WipeDataConfirmDialog({
  open,
  onOpenChange,
  title,
  appliedRows,
  balanceScopeLabel,
  email,
  pending,
  password,
  onConfirm,
}: WipeDataConfirmDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!pending) {
          onOpenChange(nextOpen)
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Trash2 aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>
            Esto no se puede deshacer. Se vaciarán:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ul className="flex max-h-60 flex-col gap-2 overflow-y-auto pr-1">
          {appliedRows.map((row) => (
            <li key={row.branch.id} className="text-sm text-muted-foreground">
              • {row.label} · {row.countLabel}
              {row.draggedByLabel
                ? ` (se vacía junto con ${row.draggedByLabel})`
                : ""}
              {row.branch.id === FINANCE_BALANCES_BRANCH
                ? ` · ${balanceScopeLabel}`
                : ""}
            </li>
          ))}
        </ul>
        <WipeConfirmPasswordSection
          email={email}
          pending={pending}
          password={password}
        />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={pending || !password.isVerified || password.isVerifying}
            onClick={onConfirm}
          >
            {pending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Trash2 className="size-4 shrink-0" aria-hidden="true" />
            )}
            {pending ? "Vaciando..." : "Vaciar datos"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
