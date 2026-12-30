"use client"

import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  scheduledCommitmentDescription,
  type ScheduledCommitment,
} from "@/src/modules/finance/transactions/lib/transaction/scheduled-commitments"
import { MovementRow } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-row"
import { IconBadge } from "@/src/shared/components/data-display/icon-badge"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { MovementNoticeMark } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-notice-mark"
import { CalendarClockIcon, CalendarDaysIcon } from "lucide-react"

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
          fallbackSurface="neutral"
          href={
            commitment.kind === "LOAN"
              ? APP_ROUTES.app.financeLoan(commitment.referenceId)
              : APP_ROUTES.app.financeSubscription(commitment.referenceId)
          }
          leading={
            <IconBadge
              size={40}
              color="var(--muted-foreground)"
              variant="strong"
            >
              <CalendarDaysIcon
                className="size-5 text-muted-foreground"
                aria-hidden
              />
            </IconBadge>
          }
          title={commitment.name}
          description={scheduledCommitmentDescription(commitment)}
          value={
            <span className="flex items-center justify-end gap-1">
              <Money
                value={commitment.amount}
                display={{ ...display, currency: commitment.currency }}
              />
              <MovementNoticeMark icon={CalendarClockIcon} label="Programado" />
            </span>
          }
        />
      ))}
    </div>
  )
}
