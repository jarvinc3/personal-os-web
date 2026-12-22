"use client"

import { PlusIcon } from "lucide-react"
import { parseISO } from "date-fns"

import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { useSubscriptionsUpcoming } from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import { Money } from "@/src/modules/finance/shared/components/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { SubscriptionDayContent } from "@/src/modules/finance/subscriptions/components/sheets/subscription-day-content"
import type { SubscriptionListActions } from "@/src/modules/finance/subscriptions/hooks/use-subscription-list-actions"
import {
  subscriptionChargeSummary,
  subscriptionDateKey,
} from "@/src/modules/finance/subscriptions/lib/subscription-calendar"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { formatDayHeaderLabel } from "@/src/shared/lib/format/date-format"

type SubscriptionDaySheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  date: string | null
  isEnabled: boolean
  display: FinanceMoneyDisplay
  today: Date
  windowDays: number
  rowActions: SubscriptionListActions
  onAdd: (date: string) => void
}

export function SubscriptionDaySheet({
  open,
  onOpenChange,
  date,
  isEnabled,
  display,
  today,
  windowDays,
  rowActions,
  onAdd,
}: SubscriptionDaySheetProps) {
  const selectedDate =
    typeof date === "string" && date ? date : subscriptionDateKey(today)
  const query = useSubscriptionsUpcoming(isEnabled && open, {
    from: selectedDate,
    to: selectedDate,
  })
  const charges = query.data?.items ?? []
  const summary = subscriptionChargeSummary({
    charges,
    baseCurrency: display.currency,
  })
  const totalDisplay = { ...display, currency: summary.currency }
  const totalLabel =
    summary.total === null ? null : (
      <Money value={summary.total} display={totalDisplay} />
    )
  const description = query.data ? (
    <>
      {`${summary.count} cobro${summary.count === 1 ? "" : "s"}`}
      {summary.total !== null ? (
        <>
          {" · "}
          <Money value={summary.total} display={totalDisplay} />
        </>
      ) : null}
    </>
  ) : undefined

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title={formatDayHeaderLabel(parseISO(selectedDate), display.locale)}
          description={description}
        />
        <SheetBody>
          {query.isError ? (
            <ErrorState
              message={financeErrorMessage(query.error)}
              onRetry={() => void query.refetch()}
              isRetrying={query.isFetching}
            />
          ) : null}
          {query.isPending && !query.data ? (
            <div className="flex flex-col gap-2" aria-hidden>
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ) : null}
          {query.data ? (
            <SubscriptionDayContent
              charges={charges}
              summary={summary}
              totalLabel={totalLabel}
              display={display}
              today={today}
              windowDays={windowDays}
              rowActions={rowActions}
            />
          ) : null}
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <Button
            type="button"
            className="flex-1"
            disabled={!query.data}
            onClick={() => onAdd(selectedDate)}
          >
            <PlusIcon className="size-4 shrink-0" aria-hidden="true" />
            Agregar
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
