"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { LoanProgressCard } from "@/src/modules/finance/loans"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/ledger-form"
import {
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import type { LinkInstallmentTargets } from "@/src/modules/finance/transactions/components/transaction-detail/use-transaction-link-targets"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { Button } from "@/src/shared/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/src/shared/components/ui/item"

function EmptyTargets({ text }: { text: string }) {
  return <p className="text-sm text-muted-foreground">{text}</p>
}

function InstallmentList({
  targets,
  selectedLoan,
  display,
}: {
  targets: LinkInstallmentTargets
  selectedLoan: NonNullable<LinkInstallmentTargets["selectedLoan"]>
  display: FinanceMoneyDisplay
}) {
  return (
    <div className="rounded-2xl border border-border bg-card">
      {targets.installments.map((installment) => (
        <Item
          key={installment.id}
          variant="default"
          render={
            <button
              type="button"
              onClick={() =>
                targets.onSelect({
                  kind: "LOAN_INSTALLMENT",
                  loanId: selectedLoan.id,
                  installmentId: installment.id,
                })
              }
            />
          }
        >
          <ItemContent>
            <ItemTitle>{`Cuota ${installment.installmentNo}`}</ItemTitle>
            <ItemDescription className="truncate text-xs">
              {`Vence ${formatCalendarDate(installment.dueDate, display.locale)}`}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <span className="text-sm font-semibold tabular-nums">
              {formatFinanceMoney(installment.amount, {
                ...display,
                currency: selectedLoan.currency,
              })}
            </span>
            <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
          </ItemActions>
        </Item>
      ))}
    </div>
  )
}

function LoanList({ targets }: { targets: LinkInstallmentTargets }) {
  return (
    <div className="rounded-2xl border border-border bg-card">
      {targets.loans.map((loan) => (
        <LoanProgressCard
          key={loan.id}
          loan={loan}
          display={targets.display}
          variant="compact"
          selected={loan.id === targets.selectedLoan?.id}
          onPress={() => targets.onSelectLoan(loan.id)}
        />
      ))}
    </div>
  )
}

/** Pestaña de cuotas: elegir préstamo y luego su cuota pendiente. */
export function LinkInstallmentsTab({
  targets,
}: {
  targets: LinkInstallmentTargets
}) {
  const { selectedLoan, display } = targets

  if (selectedLoan) {
    const hasPendingInstallments =
      targets.installments.length > 0 || targets.hasNextPage

    return (
      <>
        <Button
          type="button"
          variant="outline"
          className="justify-start"
          onClick={() => targets.onSelectLoan(null)}
        >
          <ChevronLeftIcon className="size-4 shrink-0" />
          {selectedLoan.lenderName}
        </Button>
        {hasPendingInstallments ? null : (
          <EmptyTargets text="Sin cuotas pendientes." />
        )}
        {targets.installments.length > 0 ? (
          <InstallmentList
            targets={targets}
            selectedLoan={selectedLoan}
            display={display}
          />
        ) : null}
        {hasPendingInstallments ? (
          <InfiniteListSentinel
            hasNextPage={targets.hasNextPage}
            isFetchingNextPage={targets.isFetchingNextPage}
            onLoadMore={targets.onLoadMore}
          />
        ) : null}
      </>
    )
  }

  if (targets.loans.length === 0) {
    return <EmptyTargets text="Sin préstamos con cuotas pendientes." />
  }

  return <LoanList targets={targets} />
}
