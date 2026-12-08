"use client"

import { CalendarIcon, XIcon } from "lucide-react"

import { CardStatementHeader } from "@/src/modules/finance/cards/components/statements/card-statement-header"
import { CardStatementEditForm } from "@/src/modules/finance/cards/components/statements/card-statement-edit-form"
import { CardStatementMovements } from "@/src/modules/finance/cards/components/statements/card-statement-movements"
import { CardStatementTotals } from "@/src/modules/finance/cards/components/statements/card-statement-totals"
import { useCardStatementEdit } from "@/src/modules/finance/cards/hooks/use-card-statement-edit"
import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { useCardStatementDetail } from "@/src/modules/finance/shared/hooks/instruments/use-card-statements"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

type CardStatementSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  cardId: string
  statementId: string | null
  display: FinanceMoneyDisplay
  /** Abre el formulario de captura al entrar, sin pasar por "Registrar corte". */
  defaultEditing?: boolean
}

export function CardStatementSheet({
  open,
  onOpenChange,
  cardId,
  statementId,
  display,
  defaultEditing = false,
}: CardStatementSheetProps) {
  const detailQuery = useCardStatementDetail(open, cardId, statementId)
  const detail = detailQuery.data
  const moneyDisplay = detail
    ? { ...display, currency: detail.statement.currency }
    : display
  const edit = useCardStatementEdit({
    open,
    cardId,
    statementId,
    detail,
    defaultEditing,
  })

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <CardStatementHeader
          detail={detail}
          isEditing={edit.editing}
          locale={display.locale}
          onStartEdit={edit.start}
        />
        <SheetBody>
          {detailQuery.isError ? (
            <ErrorState
              message={financeLoadErrorMessage(detailQuery.error)}
              onRetry={() => void detailQuery.refetch()}
              isRetrying={detailQuery.isFetching}
            />
          ) : null}

          <AsyncRegion
            pending={detailQuery.isPending}
            pendingFallback={
              <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
                {Array.from({ length: 4 }, (_, index) => (
                  <Skeleton key={index} className="h-12 w-full rounded-xl" />
                ))}
              </div>
            }
            empty={!detailQuery.isError && !detail}
            emptyFallback={
              <Empty className="py-10">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <CalendarIcon />
                  </EmptyMedia>
                  <EmptyTitle>Sin detalle del corte</EmptyTitle>
                  <EmptyDescription>
                    Este estado de cuenta todavía no tiene movimientos.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            }
          >
            {detail ? (
              <div className="flex flex-col gap-5">
                {edit.editing ? (
                  <CardStatementEditForm
                    values={edit.values}
                    actions={{
                      isSaving: edit.isSaving,
                      onSave: edit.save,
                      onCancel: edit.cancel,
                    }}
                  />
                ) : null}

                <CardStatementTotals
                  statement={detail.statement}
                  display={moneyDisplay}
                />

                <CardStatementMovements
                  title="Movimientos del ciclo"
                  movements={detail.movements}
                  display={moneyDisplay}
                  emptyLabel="Sin movimientos en este ciclo."
                />

                <CardStatementMovements
                  title="Pagos aplicados"
                  movements={detail.payments}
                  display={moneyDisplay}
                  emptyLabel="Sin pagos aplicados."
                />
              </div>
            ) : null}
          </AsyncRegion>
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cerrar
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
