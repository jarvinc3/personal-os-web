"use client"

import { AsyncRegion } from "@/src/modules/finance/shared/components/layout/async-region"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import {
  useInstrumentHistory,
  type InstrumentHistoryTarget,
} from "@/src/modules/finance/shared/hooks/instruments/use-instrument-history"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { SheetHelpAction, type SheetGlossaryKey } from "@/src/modules/help"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import { Money } from "@/src/modules/finance/shared/components/money"
import {
  instrumentHistoryLabel,
  instrumentHistoryLimitValues,
} from "@/src/modules/finance/shared/lib/instruments/instrument-history"
import { formatFinanceDateTimeLabel } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceInstrumentHistoryItem } from "@/src/modules/finance/shared/types/entities.types"
import type { ReactNode } from "react"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Button } from "@/src/shared/components/ui/button"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { HistoryIcon, Settings2Icon, XIcon } from "lucide-react"
import { instantToZonedWallTime } from "@/src/shared/lib/format/zoned-time"
import { useUserTimeZone } from "@/src/modules/settings/hooks/use-user-time-zone"

function historyItemAmount(
  item: FinanceInstrumentHistoryItem,
  display: FinanceMoneyDisplay
): ReactNode {
  const limitValues = instrumentHistoryLimitValues(item)
  const moneyDisplay = {
    ...display,
    currency: item.currency ?? display.currency,
  }
  if (limitValues) {
    if (limitValues.previousLimit === null) {
      return (
        <>
          Límite inicial:{" "}
          <Money value={limitValues.nextLimit} display={moneyDisplay} />
        </>
      )
    }
    return (
      <>
        <Money value={limitValues.previousLimit} display={moneyDisplay} /> →{" "}
        <Money value={limitValues.nextLimit} display={moneyDisplay} />
      </>
    )
  }
  if (item.amount === null) {
    return undefined
  }
  return <Money value={item.amount} display={moneyDisplay} />
}

type InstrumentHistorySheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  target: InstrumentHistoryTarget
  display: FinanceMoneyDisplay
  helpSheetKey: SheetGlossaryKey
}

export function InstrumentHistorySheet({
  open,
  onOpenChange,
  target,
  display,
  helpSheetKey,
}: InstrumentHistorySheetProps) {
  const historyQuery = useInstrumentHistory(open, target)
  const timeZone = useUserTimeZone()
  const items = infiniteListItems(historyQuery.data)

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Historial"
          actions={<SheetHelpAction sheetKey={helpSheetKey} />}
        />
        <SheetBody>
          {historyQuery.isError ? (
            <ErrorState
              message={financeErrorMessage(historyQuery.error)}
              onRetry={() => void historyQuery.refetch()}
              isRetrying={historyQuery.isFetching}
            />
          ) : null}

          <AsyncRegion
            pending={historyQuery.isPending && !historyQuery.data}
            pendingFallback={
              <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
                {Array.from({ length: 3 }, (_, index) => (
                  <Skeleton key={index} className="h-12 w-full rounded-xl" />
                ))}
              </div>
            }
            empty={items.length === 0}
            emptyFallback={
              <Empty className="py-8">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <HistoryIcon />
                  </EmptyMedia>
                  <EmptyTitle>Sin historial</EmptyTitle>
                  <EmptyDescription>
                    Aquí aparecen los ajustes de saldo y los cambios de límite.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            }
          >
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              {items.map((item, index) => {
                const amount = historyItemAmount(item, display)
                return (
                  <Item
                    key={item.id}
                    variant="plain"
                    className={cn(
                      "px-3",
                      !(index === items.length - 1) &&
                        "border-b border-border/60"
                    )}
                  >
                    <ItemMedia variant="icon">
                      <Settings2Icon />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{instrumentHistoryLabel(item)}</ItemTitle>
                    </ItemContent>
                    <ItemActions>
                      <ItemValue className="text-xs">
                        {formatFinanceDateTimeLabel(
                          instantToZonedWallTime(item.at, timeZone),
                          display.locale
                        )}
                      </ItemValue>
                      <span className="text-sm font-semibold tabular-nums">
                        {amount}
                      </span>
                    </ItemActions>
                  </Item>
                )
              })}
            </div>
            <InfiniteListSentinel
              hasNextPage={historyQuery.hasNextPage}
              isFetchingNextPage={historyQuery.isFetchingNextPage}
              onLoadMore={() => void historyQuery.fetchNextPage()}
            />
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
            Cancelar
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
