"use client"

import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/finance-error"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money"
import type { FinanceReceivablePayment } from "@/src/modules/finance/shared/types/entities"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"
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
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { cn } from "@/src/shared/lib/utils"
import { HandshakeIcon, PlusIcon } from "lucide-react"

type ReceivablePaymentsState = {
  items: readonly FinanceReceivablePayment[]
  isPending: boolean
  isError: boolean
  error: unknown
  isFetching: boolean
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onRetry: () => void
  onLoadMore: () => void
}

type ReceivableDetailSectionsProps = {
  money: FinanceMoneyDisplay
  locale: string
  payments: ReceivablePaymentsState
  canRegisterPayment: boolean
  onRegisterPayment: () => void
}

/** Payment action and collected installments of the receivable. */
export function ReceivableDetailSections({
  money,
  locale,
  payments,
  canRegisterPayment,
  onRegisterPayment,
}: ReceivableDetailSectionsProps) {
  return (
    <div className="mx-4 flex flex-col gap-3 rounded-3xl bg-background">
      {canRegisterPayment ? (
        <Button className="w-full" onClick={onRegisterPayment}>
          <PlusIcon />
          Registrar cobro
        </Button>
      ) : null}

      {payments.isError ? (
        <ErrorState
          message={financeLoadErrorMessage(payments.error)}
          onRetry={payments.onRetry}
          isRetrying={payments.isFetching}
        />
      ) : null}

      <AsyncRegion
        pending={payments.isPending}
        pendingFallback={
          <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        }
        empty={!payments.isError && payments.items.length === 0}
        emptyFallback={
          <Empty className="py-10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <HandshakeIcon />
              </EmptyMedia>
              <EmptyTitle>Sin cobros registrados</EmptyTitle>
              <EmptyDescription>
                Cada cobro entra como ingreso en la cuenta que elijas, así que
                el saldo y tus movimientos cuentan lo mismo.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        }
      >
        {payments.items.length > 0 ? (
          <div className="rounded-2xl border border-border bg-card">
            {payments.items.map((payment, index) => (
              <Item
                key={payment.id}
                variant="plain"
                className={cn(
                  index !== payments.items.length - 1 &&
                    "border-b border-border/60"
                )}
              >
                <ItemContent>
                  <ItemTitle>
                    {formatFinanceMoney(payment.amount, money)}
                  </ItemTitle>
                  <ItemDescription className="truncate text-xs">
                    {[
                      formatCalendarDate(payment.paidAt, locale),
                      payment.account?.name ?? "Cuenta eliminada",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  {payment.transactionId ? (
                    <Badge variant="secondary">Ingreso</Badge>
                  ) : (
                    <Badge variant="secondary">Saldo inicial</Badge>
                  )}
                </ItemActions>
              </Item>
            ))}
          </div>
        ) : null}
        <InfiniteListSentinel
          hasNextPage={payments.hasNextPage}
          isFetchingNextPage={payments.isFetchingNextPage}
          onLoadMore={payments.onLoadMore}
        />
      </AsyncRegion>

      {payments.items.length > 0 ? (
        <p className="px-1 text-xs text-muted-foreground">
          Para deshacer un cobro, borra el movimiento que creó en Movimientos:
          el saldo se corrige solo.
        </p>
      ) : null}
    </div>
  )
}
