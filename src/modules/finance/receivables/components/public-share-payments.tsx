"use client"

import { CheckIcon, HandshakeIcon, ReceiptIcon } from "lucide-react"

import { Money } from "@/src/modules/finance/shared/components/money"
import type { PublicReceivableShareItem } from "@/src/modules/finance/receivables/lib/public-receivable-share"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Badge } from "@/src/shared/components/ui/badge"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"

type PublicSharePaymentsProps = {
  item: PublicReceivableShareItem
  display: FinanceMoneyDisplay
}

export function PublicSharePayments({
  item,
  display,
}: PublicSharePaymentsProps) {
  const money = { ...display, currency: item.currency }
  const payments = item.payments.map((payment) => ({
    key: `${payment.paidAt}-${payment.amount}`,
    amount: payment.amount,
    dateLabel: formatCalendarDate(payment.paidAt, display.locale),
  }))

  return (
    <SummarySection title="Historial de pagos" icon={ReceiptIcon}>
      {payments.length === 0 ? (
        <Empty className="py-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <HandshakeIcon />
            </EmptyMedia>
            <EmptyTitle>Sin pagos registrados</EmptyTitle>
            <EmptyDescription>
              Aquí aparecerá cada pago que registre quien te debe.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        payments.map((payment, index) => (
          <Item
            key={payment.key}
            variant="plain"
            className={cn(
              index !== payments.length - 1 && "border-b border-border/60"
            )}
          >
            <ItemMedia className="size-10 rounded-full bg-success/15">
              <CheckIcon className="size-5 text-success" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>
                <Money value={payment.amount} display={money} />
              </ItemTitle>
              <ItemDescription className="truncate text-xs">
                {payment.dateLabel}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Badge variant="secondary">Pago</Badge>
            </ItemActions>
          </Item>
        ))
      )}
    </SummarySection>
  )
}
