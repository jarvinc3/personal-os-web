"use client"

import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { DetailField } from "@/src/modules/finance/transactions/components/transaction-detail/detail-field"
import {
  ALERT_SOFT_TONE_CLASS_NAME,
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Button } from "@/src/shared/components/ui/button"
import {
  CopyIcon,
  GitMergeIcon,
  LinkIcon,
  TargetIcon,
  UnlinkIcon,
  XIcon,
} from "lucide-react"

type TransactionDuplicateAlertProps = {
  transaction: FinanceTransaction
  merging: boolean
  markingNotDuplicate: boolean
  onOpenMerge: () => void
  onMarkNotDuplicate: () => void
}

export function TransactionDuplicateAlert({
  transaction,
  merging,
  markingNotDuplicate,
  onOpenMerge,
  onMarkNotDuplicate,
}: TransactionDuplicateAlertProps) {
  if (!transaction.possibleDuplicateOfId) {
    return null
  }

  return (
    <Alert className={ALERT_SOFT_TONE_CLASS_NAME.warning}>
      <CopyIcon />
      <AlertTitle>¿Duplicado?</AlertTitle>
      <AlertDescription>
        Puede ser el mismo hecho que otro movimiento.
      </AlertDescription>
      <div className="col-start-2 mt-2 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={merging}
          onClick={onOpenMerge}
        >
          <GitMergeIcon className="size-4 shrink-0" />
          Unir
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={markingNotDuplicate}
          onClick={onMarkNotDuplicate}
        >
          <XIcon className="size-4 shrink-0" />
          No es duplicado
        </Button>
      </div>
    </Alert>
  )
}

type TransactionPlanningFieldProps = {
  transaction: FinanceTransaction
  unlinking: boolean
  onOpenLink: () => void
  onOpenUnlink: () => void
}

export function TransactionPlanningField({
  transaction,
  unlinking,
  onOpenLink,
  onOpenUnlink,
}: TransactionPlanningFieldProps) {
  return (
    <DetailField label="Planificación">
      {transaction.planningLink ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-2.5">
          <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
            <TargetIcon
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden
            />
            <span className="truncate">{transaction.planningLink.label}</span>
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={unlinking}
            onClick={onOpenUnlink}
          >
            <UnlinkIcon className="size-4 shrink-0" />
            Quitar vínculo
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={onOpenLink}
        >
          <LinkIcon className="size-4 shrink-0" />
          Vincular a cuota, cobro o meta
        </Button>
      )}
    </DetailField>
  )
}
