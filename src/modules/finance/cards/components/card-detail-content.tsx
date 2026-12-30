"use client"

import { CardStatementsSection } from "@/src/modules/finance/cards/components/statements/card-statements-section"
import type { CardDetailStatements } from "@/src/modules/finance/cards/hooks/use-card-detail"
import { IrregularitiesSection } from "@/src/modules/finance/integrity"
import {
  reconciliationSheetHref,
  ReconciliationsSection,
} from "@/src/modules/finance/reconciliation"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { encodeLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceBalanceDrift,
  FinanceCard,
  FinanceReconciliationStatusItem,
} from "@/src/modules/finance/shared/types/entities.types"
import { FinanceInstrumentMovements } from "@/src/modules/finance/transactions"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs"
import {
  APP_ROUTES,
  financeTransactionNewHref,
} from "@/src/shared/constants/app-routes"
import { useTabsBehavior } from "@/src/shared/hooks/use-tabs-behavior"
import { useState } from "react"
import { useRouter } from "next/navigation"

const CARD_DETAIL_TABS = {
  statements: "statements",
  movements: "movements",
} as const

type CardDetailTab = (typeof CARD_DETAIL_TABS)[keyof typeof CARD_DETAIL_TABS]

type CardDetailContentProps = {
  card: FinanceCard
  enabled: boolean
  isCredit: boolean
  money: FinanceMoneyDisplay
  pathname: string
  drifts: readonly FinanceBalanceDrift[]
  reconciliations: readonly FinanceReconciliationStatusItem[]
  recalculatePending: boolean
  onRecalculate: (drift: FinanceBalanceDrift) => void
  statements: CardDetailStatements
  upcomingCycle: { cycleEnd: string; dueDate: string | null } | null
}

export function CardDetailContent({
  card,
  enabled,
  isCredit,
  money,
  pathname,
  drifts,
  reconciliations,
  recalculatePending,
  onRecalculate,
  statements,
  upcomingCycle,
}: CardDetailContentProps) {
  const router = useRouter()
  const [tab, setTab] = useState<CardDetailTab>(CARD_DETAIL_TABS.statements)
  const tabsBehavior = useTabsBehavior({
    value: tab,
    onValueChange: (value) => setTab(value as CardDetailTab),
  })
  const movements = (
    <FinanceInstrumentMovements
      enabled={enabled}
      display={money}
      sources={[{ cardId: card.id }]}
      emptyLabel="Sin movimientos"
      emptyDescription="Registra un gasto o un ingreso de esta tarjeta."
      createLabel="Movimiento"
      onCreate={() =>
        router.push(
          financeTransactionNewHref({
            type: "DEBIT",
            destination: encodeLedgerTarget("card", card.id),
            returnTo: pathname,
          })
        )
      }
    />
  )

  return (
    <div className="mx-4 -mt-4 flex flex-col gap-3 rounded-3xl bg-background">
      <IrregularitiesSection
        drifts={drifts}
        reconciliationItems={reconciliations}
        display={money}
        driftHref={() => null}
        reconciliationHref={(item) =>
          reconciliationSheetHref({
            pathname,
            sheetKey: FINANCE_SHEET_KEYS.cardReconciliation,
            currency: item.currency,
          })
        }
        recalculatePending={recalculatePending}
        onRecalculate={onRecalculate}
      />
      {isCredit ? (
        <Tabs
          {...tabsBehavior}
          className="flex min-h-0 w-full flex-1 flex-col gap-4 p-1.5"
        >
          <TabsList className="w-full rounded-2xl bg-background">
            <TabsTrigger
              value={CARD_DETAIL_TABS.statements}
              className="rounded-2xl py-4"
            >
              Estados de cuenta
            </TabsTrigger>
            <TabsTrigger
              value={CARD_DETAIL_TABS.movements}
              className="rounded-2xl py-4"
            >
              Movimientos
            </TabsTrigger>
          </TabsList>
          <TabsContent value={CARD_DETAIL_TABS.statements}>
            {statements.isError ? (
              <ErrorState
                message={financeLoadErrorMessage(statements.error)}
                onRetry={statements.onRetry}
                isRetrying={statements.isFetching}
              />
            ) : null}
            <CardStatementsSection
              cardId={card.id}
              statements={statements.items}
              upcomingCycle={upcomingCycle}
              display={money}
              isPending={statements.isPending}
              emptyLabel="Sin estados de cuenta"
              emptyDescription="Configura el día de cierre para seguir cada ciclo."
              createLabel="Tarjeta"
              hasNextPage={statements.hasNextPage}
              isFetchingNextPage={statements.isFetchingNextPage}
              onLoadMore={statements.onLoadMore}
              onCreate={() =>
                router.push(
                  `${APP_ROUTES.app.financeCardNew}?institutionId=${card.institutionId}`
                )
              }
            />
          </TabsContent>
          <TabsContent value={CARD_DETAIL_TABS.movements}>
            {movements}
          </TabsContent>
        </Tabs>
      ) : (
        movements
      )}
      {isCredit ? (
        <ReconciliationsSection
          enabled={enabled}
          target={{ cardId: card.id }}
          display={money}
        />
      ) : null}
    </div>
  )
}
