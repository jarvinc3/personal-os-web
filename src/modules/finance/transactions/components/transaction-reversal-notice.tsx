import { ExternalLinkIcon, RotateCcwIcon } from "lucide-react"

import type { FinanceTransaction } from "@/src/modules/finance/shared/types/entities"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Button } from "@/src/shared/components/ui/button"

type TransactionReversalNoticeProps = {
  transaction: FinanceTransaction
  onOpenOriginal: (id: string) => void
}

export function TransactionReversalNotice({
  transaction,
  onOpenOriginal,
}: TransactionReversalNoticeProps) {
  if (transaction.status !== "REVERSED") {
    return null
  }

  const originalId = transaction.linkedTransactionId
  const explanation =
    transaction.source === "EMAIL"
      ? "El banco devolvió este movimiento y el saldo volvió a su lugar."
      : "El saldo de este movimiento volvió a su lugar."

  return (
    <div className="mx-4 mb-3">
      <Alert>
        <RotateCcwIcon className="text-muted-foreground" aria-hidden />
        <AlertTitle>Revertido</AlertTitle>
        <AlertDescription>{explanation}</AlertDescription>
        {originalId ? (
          <AlertAction>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="Ver movimiento original"
              title="Ver movimiento original"
              onClick={() => onOpenOriginal(originalId)}
            >
              <ExternalLinkIcon className="size-4 shrink-0" aria-hidden />
            </Button>
          </AlertAction>
        ) : null}
      </Alert>
    </div>
  )
}
