"use client"

import { Building2Icon, LandmarkIcon, TagsIcon } from "lucide-react"

import { BankChargeMonths } from "@/src/modules/finance/reconciliation/components/bank-charge-months"
import { BankChargeRows } from "@/src/modules/finance/reconciliation/components/bank-charge-rows"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { useBankCharges } from "@/src/modules/finance/shared/hooks/transactions/use-reconciliations"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import {
  bankChargesRange,
  moneyMagnitude,
} from "@/src/modules/finance/shared/lib/reconciliation/reconciliation"
import { FINANCE_RECONCILIATION_KIND_LABEL } from "@/src/modules/finance/shared/types/entities.types"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

type BankChargesViewProps = {
  enabled: boolean
  display: FinanceMoneyDisplay
  today: string
}

export function BankChargesView({
  enabled,
  display,
  today,
}: BankChargesViewProps) {
  const range = bankChargesRange(today)
  const query = useBankCharges(enabled, range)
  const charges = query.data
  const maxMonth = Math.max(
    1,
    ...(charges?.byMonth.map((month) => moneyMagnitude(month.total)) ?? [1])
  )
  const year = range.from.slice(0, 4)

  if (query.isError) {
    return (
      <ErrorState
        message={financeErrorMessage(query.error)}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    )
  }

  return (
    <AsyncRegion
      pending={query.isPending}
      pendingFallback={
        <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      }
      empty={!charges || charges.count === 0}
      emptyFallback={
        <Empty className="py-8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <LandmarkIcon />
            </EmptyMedia>
            <EmptyTitle>Sin cargos este año</EmptyTitle>
            <EmptyDescription>
              Al conciliar una cuenta o tarjeta, la diferencia queda aquí.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      }
    >
      {charges ? (
        <div className="flex flex-col gap-4">
          <BankChargeMonths
            charges={charges}
            year={year}
            maxMonth={maxMonth}
            display={display}
            magnitude={moneyMagnitude}
          />
          <BankChargeRows
            title="Por categoría"
            icon={TagsIcon}
            rows={charges.byKind.map((entry) => ({
              key: entry.kind,
              label: FINANCE_RECONCILIATION_KIND_LABEL[entry.kind],
              total: entry.total,
            }))}
            display={display}
            magnitude={moneyMagnitude}
          />
          {charges.byInstitution.length > 0 ? (
            <BankChargeRows
              title="Por banco"
              icon={Building2Icon}
              rows={charges.byInstitution.map((entry) => ({
                key: entry.name,
                label: entry.name,
                total: entry.total,
              }))}
              display={display}
              magnitude={moneyMagnitude}
            />
          ) : null}
        </div>
      ) : null}
    </AsyncRegion>
  )
}
