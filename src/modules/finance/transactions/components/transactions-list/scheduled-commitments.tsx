"use client"

import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  scheduledCommitmentDescription,
  type ScheduledCommitment,
} from "@/src/modules/finance/transactions/lib/transaction/scheduled-commitments"
import { MovementRow } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-row"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { Badge } from "@/src/shared/components/ui/badge"
import { CalendarDaysIcon } from "lucide-react"

export function ScheduledCommitments({
  commitments,
  display,
}: {
  commitments: readonly ScheduledCommitment[]
  display: FinanceMoneyDisplay
}) {
  if (commitments.length === 0) {
    return null
  }

  return (
    <div className="flex flex-col gap-2">
      {commitments.map((commitment) => (
        <MovementRow
          key={commitment.id}
          href={
            commitment.kind === "LOAN"
              ? APP_ROUTES.app.financeLoan(commitment.referenceId)
              : APP_ROUTES.app.financeSubscription(commitment.referenceId)
          }
          leading={
            <CalendarDaysIcon
              className="size-5 text-muted-foreground"
              aria-hidden
            />
          }
          title={commitment.name}
          description={scheduledCommitmentDescription(commitment)}
          value={
            <span className="flex flex-col items-end gap-1">
              <Money
                value={commitment.amount}
                display={{ ...display, currency: commitment.currency }}
              />
              <Badge variant="warning">Programado</Badge>
            </span>
          }
        />
      ))}
    </div>
  )
}
