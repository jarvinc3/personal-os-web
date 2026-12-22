"use client"

import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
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
  if (transaction.planningLink) {
    const removeLabel = `Quitar vínculo de ${transaction.planningLink.label}`
    return (
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="h-10 w-full sm:w-fit"
        disabled={unlinking}
        onClick={onOpenUnlink}
        aria-label={removeLabel}
        title={removeLabel}
      >
        <UnlinkIcon className="size-4 shrink-0" aria-hidden />
        Quitar vínculo
      </Button>
    )
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="h-10 w-full sm:w-fit"
      onClick={onOpenLink}
    >
      <LinkIcon className="size-4 shrink-0" aria-hidden />
      Vincular a cuota, cobro o meta
    </Button>
  )
}
