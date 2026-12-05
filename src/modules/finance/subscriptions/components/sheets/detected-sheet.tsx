"use client"

import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useCreateSubscription } from "@/src/modules/finance/shared/hooks/planning/use-subscriptions"
import {
  useRecurring,
  useUpdateRecurring,
} from "@/src/modules/finance/shared/hooks/planning/use-recurring"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { infiniteListItems } from "@/src/modules/finance/shared/lib/query/finance-query-options"
import { subscriptionPayloadFromPattern } from "@/src/modules/finance/subscriptions/lib/subscription-view"
import { RecurringArchiveSheet } from "@/src/modules/finance/subscriptions/components/recurring/recurring-archive-sheet"
import { RecurringPatternCard } from "@/src/modules/finance/subscriptions/components/recurring/recurring-pattern-card"
import type { FinanceRecurringPattern } from "@/src/modules/finance/shared/types/entities.types"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { SheetHelpAction } from "@/src/modules/help"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { usePicker } from "@/src/shared/hooks/use-picker"
import { CheckIcon, InboxIcon, XIcon } from "lucide-react"
import { useState } from "react"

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
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const recurringQuery = useRecurring(isEnabled && open, "SUGGESTED")
  const categoriesQuery = useCategories(isEnabled && open)
  const updateMutation = useUpdateRecurring()
  const createMutation = useCreateSubscription()
  const patterns = infiniteListItems(recurringQuery.data)
  const categories = categoriesQuery.data ?? []

  async function confirm(pattern: FinanceRecurringPattern) {
    setConfirmingId(pattern.id)
    try {
      await createMutation.mutateAsync(subscriptionPayloadFromPattern(pattern))
      await updateMutation.mutateAsync({
        id: pattern.id,
        body: { status: "CONFIRMED" },
      })
      appToast.success({ text1: `${pattern.merchantName} es suscripción` })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    } finally {
      setConfirmingId(null)
    }
  }

  async function dismiss(pattern: FinanceRecurringPattern) {
    try {
      await updateMutation.mutateAsync({
        id: pattern.id,
        body: { status: "DISMISSED" },
      })
      appToast.success({ text1: "Descartado" })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Detectados del correo"
          description="Cobros repetidos que pueden ser suscripciones"
          actions={
            <SheetHelpAction
              sheetKey={FINANCE_SHEET_KEYS.subscriptionDetected}
            />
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
          {!recurringQuery.isPending && patterns.length === 0 ? (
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
            {patterns.map((pattern) => (
              <RecurringPatternCard
                key={pattern.id}
                pattern={pattern}
                categories={categories}
                display={display}
                actions={
                  <>
                    <Button
                      type="button"
                      size="sm"
                      disabled={confirmingId === pattern.id}
                      onClick={() => void confirm(pattern)}
                    >
                      {confirmingId === pattern.id ? (
                        <Spinner className="size-4" />
                      ) : (
                        <CheckIcon className="size-4 shrink-0" />
                      )}
                      Confirmar
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      aria-label="Descartar"
                      disabled={updateMutation.isPending}
                      onClick={() => void dismiss(pattern)}
                    >
                      <XIcon className="size-4 shrink-0" />
                    </Button>
                  </>
                }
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
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => openPicker("archive")}
          >
            <InboxIcon className="size-4 shrink-0" />
            Bandeja completa
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
