"use client"

import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import {
  recordOptionsToRowActions,
  recordOptionsToSwipeActions,
} from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { LoanProgressCard } from "@/src/modules/finance/loans"
import type {
  FinanceInstitution,
  FinanceLoan,
} from "@/src/modules/finance/shared/types/entities.types"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { RowContextMenu } from "@/src/shared/components/lists/row-context-menu"
import { SwipeActionRow } from "@/src/shared/components/lists/swipe-action-row"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { HandCoinsIcon, PlusIcon } from "lucide-react"

type PlanningLoansTabProps = {
  loans: FinanceLoan[]
  institutions: FinanceInstitution[]
  pending: boolean
  creating: boolean
  display: FinanceMoneyDisplay
  onCreate: () => void
  loanOptions: (loan: FinanceLoan) => readonly RecordOption[]
}

function LoanRow({
  loan,
  institution,
  display,
  options,
}: {
  loan: FinanceLoan
  institution: FinanceInstitution | undefined
  display: FinanceMoneyDisplay
  options: readonly RecordOption[]
}) {
  const card = (
    <LoanProgressCard
      loan={loan}
      display={display}
      institution={institution}
      href={APP_ROUTES.app.financeLoan(loan.id)}
    />
  )
  const swipeActions = recordOptionsToSwipeActions(options)
  const row = swipeActions ? (
    <SwipeActionRow actions={swipeActions}>{card}</SwipeActionRow>
  ) : (
    card
  )

  return (
    <RowContextMenu actions={recordOptionsToRowActions(options)}>
      {row}
    </RowContextMenu>
  )
}

export function PlanningLoansTab({
  loans,
  institutions,
  pending,
  creating,
  display,
  onCreate,
  loanOptions,
}: PlanningLoansTabProps) {
  return (
    <AsyncRegion
      pending={pending}
      pendingFallback={
        <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      }
      empty={loans.length === 0}
      emptyFallback={
        <Empty className="py-8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <HandCoinsIcon />
            </EmptyMedia>
            <EmptyTitle>Aún no hay préstamos</EmptyTitle>
            <EmptyDescription>
              Registra cuotas, tasa anual y próximo vencimiento.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={onCreate} disabled={creating}>
              {creating ? (
                <Spinner className="size-4" />
              ) : (
                <PlusIcon className="size-4 shrink-0" />
              )}
              Crear préstamo
            </Button>
          </EmptyContent>
        </Empty>
      }
    >
      {loans.map((loan) => (
        <LoanRow
          key={loan.id}
          loan={loan}
          institution={institutions.find(
            (item) => item.id === loan.institutionId
          )}
          display={display}
          options={loanOptions(loan)}
        />
      ))}
    </AsyncRegion>
  )
}
