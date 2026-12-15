"use client"

import type { LoanDetailInstallments } from "@/src/modules/finance/loans/hooks/use-loan-detail"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  FINANCE_LOAN_INSTALLMENT_STATUS_LABEL,
  type FinanceLoan,
  type FinanceLoanInstallment,
} from "@/src/modules/finance/shared/types/entities.types"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { Money } from "@/src/modules/finance/shared/components/money"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { HandCoinsIcon, PencilIcon, TableIcon } from "lucide-react"
import { useRouter } from "next/navigation"

const INSTALLMENT_STATUS_VARIANT: Record<
  FinanceLoanInstallment["status"],
  "success" | "warning" | "destructive"
> = {
  PENDING: "warning",
  PARTIAL: "warning",
  PAID: "success",
  OVERDUE: "destructive",
}

type LoanDetailInstallmentListProps = {
  loan: FinanceLoan
  money: FinanceMoneyDisplay
  locale: string
  installments: LoanDetailInstallments
  nextInstallment: FinanceLoanInstallment | null
  onPay: () => void
  onOpenInstallment: (installmentId: string) => void
  onOpenAmortization: () => void
}

export function LoanDetailInstallmentList({
  loan,
  money,
  locale,
  installments,
  nextInstallment,
  onPay,
  onOpenInstallment,
  onOpenAmortization,
}: LoanDetailInstallmentListProps) {
  const router = useRouter()
  const items = installments.items

  return (
    <div className="mx-4 flex flex-col gap-3 rounded-3xl bg-background">
      {nextInstallment ? (
        <Button type="button" className="w-full" onClick={onPay}>
          <HandCoinsIcon className="size-4 shrink-0" />
          Pagar cuota
        </Button>
      ) : null}
      {installments.isError ? (
        <ErrorState
          message={financeLoadErrorMessage(installments.error)}
          onRetry={installments.onRetry}
          isRetrying={installments.isFetching}
        />
      ) : null}

      <AsyncRegion
        pending={installments.isPending}
        pendingFallback={
          <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        }
        empty={!installments.isError && items.length === 0}
        emptyFallback={
          <Empty className="py-10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <HandCoinsIcon />
              </EmptyMedia>
              <EmptyTitle>Sin cuotas</EmptyTitle>
              <EmptyDescription>
                Define la cuota y el plazo para seguir los pagos.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                onClick={() =>
                  router.push(APP_ROUTES.app.financeLoanEdit(loan.id))
                }
              >
                <PencilIcon />
                Editar préstamo
              </Button>
            </EmptyContent>
          </Empty>
        }
      >
        {items.length > 0 ? (
          <div className="rounded-2xl border border-border bg-card">
            {items.map((installment) => (
              <Item
                key={installment.id}
                className="px-3"
                render={
                  <button
                    type="button"
                    onClick={() => onOpenInstallment(installment.id)}
                  />
                }
              >
                <ItemContent>
                  <ItemTitle>{`Cuota ${installment.installmentNo}`}</ItemTitle>
                </ItemContent>
                <ItemActions>
                  <ItemValue className="max-w-[50vw] truncate text-xs md:max-w-[24rem] md:text-right">
                    {`Vence ${formatCalendarDate(installment.dueDate, locale)} · Capital `}
                    <Money value={installment.principal} display={money} />
                    {" · Interés "}
                    <Money value={installment.interest} display={money} />
                  </ItemValue>
                  <span className="text-sm font-semibold tabular-nums">
                    <Money value={installment.amount} display={money} />
                  </span>
                  <Badge
                    variant={INSTALLMENT_STATUS_VARIANT[installment.status]}
                  >
                    {FINANCE_LOAN_INSTALLMENT_STATUS_LABEL[installment.status]}
                  </Badge>
                </ItemActions>
              </Item>
            ))}
          </div>
        ) : null}
        <InfiniteListSentinel
          hasNextPage={installments.hasNextPage}
          isFetchingNextPage={installments.isFetchingNextPage}
          onLoadMore={installments.onLoadMore}
        />
      </AsyncRegion>

      {items.length > 0 ? (
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={onOpenAmortization}
        >
          <TableIcon className="size-4 shrink-0" />
          Ver plan de amortización
        </Button>
      ) : null}
    </div>
  )
}
