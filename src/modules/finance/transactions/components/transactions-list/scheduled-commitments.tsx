"use client"

import Link from "next/link"

import { Badge } from "@/src/shared/components/ui/badge"
import { CalendarDaysIcon } from "lucide-react"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { Money } from "@/src/modules/finance/shared/components/money"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { ScheduledCommitment } from "@/src/modules/finance/transactions/lib/transaction/scheduled-commitments"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"

/** Cuotas y suscripciones programadas del mes, con su fecha y su monto. */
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
    <div className="flex flex-col gap-2 px-2 py-3 md:px-0">
      {commitments.map((commitment) => (
        <div
          key={commitment.id}
          className="overflow-hidden rounded-2xl border border-border"
        >
          <Item
            render={
              <Link
                href={
                  commitment.kind === "LOAN"
                    ? APP_ROUTES.app.financeLoan(commitment.referenceId)
                    : APP_ROUTES.app.financeSubscription(commitment.referenceId)
                }
              />
            }
          >
            <ItemMedia variant="icon">
              <CalendarDaysIcon />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{commitment.name}</ItemTitle>
            </ItemContent>
            <ItemActions>
              <ItemValue className="max-w-[45vw] truncate text-xs md:max-w-[22rem] md:text-right">
                {`${commitment.kind === "LOAN" ? "Cuota de préstamo" : "Suscripción"} · ${formatCalendarDate(commitment.date, display.locale)}${commitment.hasPaymentMethod ? "" : " · Sin método de pago"}`}
              </ItemValue>
              <span className="flex flex-col items-end gap-1">
                <Money
                  value={commitment.amount}
                  display={{ ...display, currency: commitment.currency }}
                />
                <Badge variant="warning">Programado</Badge>
              </span>
              <LinkPendingOverlay />
            </ItemActions>
          </Item>
        </div>
      ))}
    </div>
  )
}
