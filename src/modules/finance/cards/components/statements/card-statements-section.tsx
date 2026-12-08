"use client"

import { useState } from "react"

import { CardStatementCard } from "@/src/modules/finance/cards/components/statements/card-statement-card"
import { CardStatementRegisterButton } from "@/src/modules/finance/cards/components/statements/card-statement-register-button"
import { CardStatementSheet } from "@/src/modules/finance/cards/components/statements/card-statement-sheet"
import { CardStatementsEmpty } from "@/src/modules/finance/cards/components/statements/card-statements-empty"
import { CardUpcomingCycleCard } from "@/src/modules/finance/cards/components/statements/card-upcoming-cycle-card"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { StatementImportButton } from "@/src/modules/finance/shared/components/statement-import-button"
import type { UpcomingCardCycle } from "@/src/modules/finance/shared/lib/instruments/cards/card-credit"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCardStatement } from "@/src/modules/finance/shared/types/entities.types"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

type CardStatementsSectionProps = {
  cardId: string
  statements: readonly FinanceCardStatement[]
  upcomingCycle: UpcomingCardCycle | null
  display: FinanceMoneyDisplay
  isPending: boolean
  emptyLabel: string
  emptyDescription: string
  onCreate: () => void
  createLabel: string
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onLoadMore: () => void
}

export function CardStatementsSection({
  cardId,
  statements,
  upcomingCycle,
  display,
  isPending,
  emptyLabel,
  emptyDescription,
  onCreate,
  createLabel,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
}: CardStatementsSectionProps) {
  const statementSheet = useSheetParam(FINANCE_SHEET_KEYS.cardStatement)
  const [statementEditing, setStatementEditing] = useState(false)

  function openStatement(statementId: string | null, editing: boolean): void {
    setStatementEditing(editing)
    statementSheet.setOpen(true, statementId)
  }

  return (
    <>
      <AsyncRegion
        pending={isPending}
        pendingFallback={
          <div className="flex flex-col gap-3">
            <Skeleton
              className="h-40 border border-border bg-muted/40"
              aria-hidden
            />
            <Skeleton
              className="h-40 border border-border bg-muted/40"
              aria-hidden
            />
          </div>
        }
        empty={statements.length === 0 && upcomingCycle === null}
        emptyFallback={
          <CardStatementsEmpty
            title={emptyLabel}
            description={emptyDescription}
            createLabel={createLabel}
            onCreate={onCreate}
          />
        }
      >
        <div className="flex flex-col gap-3">
          {upcomingCycle ? (
            <CardUpcomingCycleCard upcomingCycle={upcomingCycle} />
          ) : null}
          {statements.length > 0 ? (
            <p className="px-1 text-xs text-muted-foreground">
              Los cortes son acumulativos: el saldo de cada uno incluye el
              anterior y sus restantes no se suman como deudas.
            </p>
          ) : null}
          {statements.map((statement) => (
            <CardStatementCard
              key={statement.id}
              statement={statement}
              display={display}
              onOpen={(statementId) => openStatement(statementId, false)}
            />
          ))}
          {statements.length > 0 ? (
            <CardStatementRegisterButton
              label="Registrar corte"
              onClick={() => openStatement(statements[0]?.id ?? null, true)}
            />
          ) : null}
          <InfiniteListSentinel
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={onLoadMore}
          />
        </div>
      </AsyncRegion>
      <StatementImportButton cardId={cardId} className="w-full" />
      <CardStatementSheet
        open={statementSheet.open}
        onOpenChange={statementSheet.setOpen}
        cardId={cardId}
        statementId={statementSheet.sheetId}
        display={display}
        defaultEditing={statementEditing}
      />
    </>
  )
}
