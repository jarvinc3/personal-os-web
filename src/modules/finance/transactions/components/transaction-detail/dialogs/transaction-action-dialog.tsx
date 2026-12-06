"use client"

import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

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
import { XIcon } from "lucide-react"

type TransactionActionDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  icon: LucideIcon
  actionIcon?: LucideIcon
  title: string
  description: ReactNode
  actionLabel: string
  pendingLabel: string
  pending: boolean
  onConfirm: () => void
  destructive?: boolean
}

/** Confirmación de una acción sobre el movimiento: un solo molde para todas. */
export function TransactionActionDialog({
  open,
  onOpenChange,
  icon: Icon,
  actionIcon,
  title,
  description,
  actionLabel,
  pendingLabel,
  pending,
  onConfirm,
  destructive = false,
}: TransactionActionDialogProps) {
  const ActionIcon = actionIcon ?? Icon
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) {
          onOpenChange(next)
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia
            className={
              destructive
                ? "bg-destructive/10 text-destructive"
                : "bg-muted text-muted-foreground"
            }
          >
            <Icon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            variant={destructive ? "destructive" : "default"}
            disabled={pending}
            onClick={onConfirm}
          >
            {pending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <ActionIcon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {pending ? pendingLabel : actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
