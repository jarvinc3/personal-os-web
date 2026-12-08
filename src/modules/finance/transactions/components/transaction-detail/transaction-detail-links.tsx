"use client"

import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities.types"
import { isTransferTransaction } from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import {
  ALERT_SOFT_TONE_CLASS_NAME,
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Button } from "@/src/shared/components/ui/button"
import { SummarySection } from "@/src/shared/components/data-display/summary"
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

type TransactionDetailLinksProps = {
  transaction: FinanceTransaction
  unlinking: boolean
  onOpenLink: () => void
  onOpenUnlink: () => void
}

export function TransactionDetailLinks({
  transaction,
  unlinking,
  onOpenLink,
  onOpenUnlink,
}: TransactionDetailLinksProps) {
  if (isTransferTransaction(transaction)) {
    return null
  }

  return (
    <SummarySection title="Planificación" icon={TargetIcon}>
      {transaction.planningLink ? (
        <>
          <p className="px-1 text-sm font-medium">
            {transaction.planningLink.label}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            disabled={unlinking}
            onClick={onOpenUnlink}
          >
            <UnlinkIcon className="size-4 shrink-0" />
            Quitar vínculo
          </Button>
        </>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={onOpenLink}
        >
          <LinkIcon className="size-4 shrink-0" />
          Vincular a cuota, cobro o meta
        </Button>
      )}
    </SummarySection>
  )
}
