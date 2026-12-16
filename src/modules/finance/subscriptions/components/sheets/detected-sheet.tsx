"use client"

import { InboxIcon } from "lucide-react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { RecurringArchiveSheet } from "@/src/modules/finance/subscriptions/components/recurring/recurring-archive-sheet"
import { DetectedPatternRow } from "@/src/modules/finance/subscriptions/components/sheets/detected-pattern-row"
import { useDetectedSheet } from "@/src/modules/finance/subscriptions/hooks/use-detected-sheet"
import { SheetHelpAction } from "@/src/modules/help"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SheetHeaderMenu } from "@/src/shared/components/sheets/sheet-header-menu"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { usePicker } from "@/src/shared/hooks/use-picker"

type DetectedSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  isEnabled: boolean
  display: FinanceMoneyDisplay
}

/** Recurring charges detected from the mailbox, waiting to be confirmed. */
export function DetectedSheet({
  open,
  onOpenChange,
  isEnabled,
  display,
}: DetectedSheetProps) {
  const { picker, openPicker, closeHandlerFor } = usePicker<"none" | "archive">(
    "none"
  )
  const detected = useDetectedSheet({ open, isEnabled })
  const recurringQuery = detected.recurringQuery

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Detectados del correo"
          description="Cobros repetidos que pueden ser suscripciones"
          actions={
            <>
              <SheetHelpAction
                sheetKey={FINANCE_SHEET_KEYS.subscriptionDetected}
              />
              <SheetHeaderMenu
                label="Opciones de detectados"
                actions={[
                  {
                    id: "full-inbox",
                    label: "Bandeja completa",
                    icon: InboxIcon,
                    onSelect: () => openPicker("archive"),
                  },
                ]}
              />
            </>
          }
        />
        <SheetBody>
          {recurringQuery.isError ? (
            <ErrorState
              message={financeErrorMessage(recurringQuery.error)}
              onRetry={() => void recurringQuery.refetch()}
              isRetrying={recurringQuery.isFetching}
            />
          ) : null}
          {recurringQuery.isPending && !recurringQuery.data ? (
            <div className="flex flex-col gap-2 px-3 py-2" aria-hidden>
              {Array.from({ length: 3 }, (_, index) => (
                <Skeleton key={index} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          ) : null}
          {!recurringQuery.isPending && detected.patterns.length === 0 ? (
            <Empty className="py-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <InboxIcon />
                </EmptyMedia>
                <EmptyTitle>Sin cobros por confirmar</EmptyTitle>
                <EmptyDescription>
                  No hay cobros repetidos detectados en el correo.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : null}
          <div className="flex flex-col gap-2">
            {detected.patterns.map((pattern) => (
              <DetectedPatternRow
                key={pattern.id}
                pattern={pattern}
                categories={detected.categories}
                display={display}
                isConfirming={detected.confirmingId === pattern.id}
                isDismissing={detected.isDismissing}
                onConfirm={() => void detected.confirm(pattern)}
                onDismiss={() => void detected.dismiss(pattern)}
              />
            ))}
          </div>
          <InfiniteListSentinel
            hasNextPage={recurringQuery.hasNextPage}
            isFetchingNextPage={recurringQuery.isFetchingNextPage}
            onLoadMore={() => void recurringQuery.fetchNextPage()}
          />
          <RecurringArchiveSheet
            open={picker === "archive"}
            onOpenChange={closeHandlerFor("archive")}
            display={display}
          />
        </SheetBody>
      </DrawerContent>
    </Drawer>
  )
}
