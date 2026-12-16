"use client"

import { Fragment } from "react"

import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import type { RecordOption } from "@/src/modules/finance/shared/components/record-options-sheet"
import {
  recordOptionsToRowActions,
  recordOptionsToSwipeActions,
} from "@/src/modules/finance/shared/lib/actions/record-option-actions"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceReceivable } from "@/src/modules/finance/shared/types/entities.types"
import {
  ReceivableCard,
  ReceivableTotalsStrip,
} from "@/src/modules/finance/receivables"
import type { useReceivableShareMode } from "@/src/modules/finance/planning/hooks/use-receivable-share-mode"
import { RowContextMenu } from "@/src/shared/components/lists/row-context-menu"
import { SwipeActionRow } from "@/src/shared/components/lists/swipe-action-row"
import { Button } from "@/src/shared/components/ui/button"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { HandshakeIcon, PlusIcon } from "lucide-react"

type PlanningReceivablesTabProps = {
  receivables: FinanceReceivable[]
  pending: boolean
  display: FinanceMoneyDisplay
  share: ReturnType<typeof useReceivableShareMode>
  shareDebtor: string | null
  onCreate: () => void
  receivableOptions: (receivable: FinanceReceivable) => readonly RecordOption[]
}

export function PlanningReceivablesTab({
  receivables,
  pending,
  display,
  share,
  shareDebtor,
  onCreate,
  receivableOptions,
}: PlanningReceivablesTabProps) {
  return (
    <div className="flex flex-col gap-2">
      {receivables.length === 0 ? null : (
        <ReceivableTotalsStrip receivables={receivables} display={display} />
      )}
      <AsyncRegion
        pending={pending}
        pendingFallback={
          <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        }
        empty={receivables.length === 0}
        emptyFallback={
          <Empty className="py-8">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <HandshakeIcon />
              </EmptyMedia>
              <EmptyTitle>Aún no hay cobros</EmptyTitle>
              <EmptyDescription>
                Lo que te deben. Archiva o borra los que ya no apliquen.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button onClick={onCreate}>
                <PlusIcon className="size-4 shrink-0" />
                Crear cobro
              </Button>
            </EmptyContent>
          </Empty>
        }
      >
        {receivables.map((item) => {
          const dimmed =
            share.active &&
            shareDebtor !== null &&
            item.debtorName !== shareDebtor
          const card = (
            <ReceivableCard
              source={{ kind: "receivable", receivable: item }}
              display={display}
              href={
                share.active
                  ? undefined
                  : APP_ROUTES.app.financeReceivable(item.id)
              }
              onPress={
                share.active && !dimmed
                  ? () => share.toggle(item.id)
                  : undefined
              }
              selection={
                share.active
                  ? {
                      selected: share.selectedIds.includes(item.id),
                      dimmed,
                    }
                  : undefined
              }
              onLongPress={
                share.active ? () => share.toggle(item.id) : undefined
              }
            />
          )

          if (share.active) {
            return <Fragment key={item.id}>{card}</Fragment>
          }

          const options = receivableOptions(item)
          const swipeActions = recordOptionsToSwipeActions(options)
          const row = swipeActions ? (
            <SwipeActionRow actions={swipeActions}>{card}</SwipeActionRow>
          ) : (
            card
          )

          // Fuera de la selección, mantener presionado abre el menú de la card
          // y «Seleccionar» empieza la selección con este cobro marcado.
          return (
            <RowContextMenu
              key={item.id}
              actions={recordOptionsToRowActions(options)}
              onSelectRow={() => share.selectOnly(item.id)}
            >
              {row}
            </RowContextMenu>
          )
        })}
      </AsyncRegion>
    </div>
  )
}
