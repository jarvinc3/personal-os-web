"use client"

import { ReceiptTextIcon } from "lucide-react"

import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { CalendarUpcomingSection } from "@/src/modules/finance/subscriptions/components/calendar/calendar-upcoming-section"
import { SubscriptionsCalendarPanel } from "@/src/modules/finance/subscriptions/components/calendar/subscriptions-calendar-panel"
import { SubscriptionListActionOverlays } from "@/src/modules/finance/subscriptions/components/list/subscription-list-action-overlays"
import { SubscriptionsHero } from "@/src/modules/finance/subscriptions/components/list/subscriptions-hero"
import { AlertsSheet } from "@/src/modules/finance/subscriptions/components/sheets/alerts-sheet"
import { DetectedSheet } from "@/src/modules/finance/subscriptions/components/sheets/detected-sheet"
import { SubscriptionDaySheet } from "@/src/modules/finance/subscriptions/components/sheets/subscription-day-sheet"
import { SubscriptionSheet } from "@/src/modules/finance/subscriptions/components/sheets/subscription-sheet"
import { UpcomingSheet } from "@/src/modules/finance/subscriptions/components/sheets/upcoming-sheet"
import { useSubscriptionsScreen } from "@/src/modules/finance/subscriptions/hooks/use-subscriptions-screen"
import { ExpandableFab } from "@/src/shared/components/fab/expandable-fab"
import { ErrorState } from "@/src/shared/components/feedback/error-state"

export function SubscriptionsScreen() {
  return (
    <FinanceGate>
      <SubscriptionsScreenBody />
    </FinanceGate>
  )
}

function SubscriptionsScreenBody() {
  const screen = useSubscriptionsScreen()
  const { summaryQuery, display, calendar, listActions } = screen

  return (
    <div className="flex flex-col gap-5">
      <SubscriptionsHero
        month={calendar.monthOverview}
        baseCurrency={display.currency}
        badges={screen.badges}
        loading={calendar.chargesQuery.isPending && !calendar.chargesQuery.data}
        onUpcoming={() => screen.upcomingSheet.setOpen(true)}
        onAlerts={() => screen.alertsSheet.setOpen(true)}
        onDetected={() => screen.detectedSheet.setOpen(true)}
      />

      {summaryQuery.isError ? (
        <ErrorState
          message={financeErrorMessage(summaryQuery.error)}
          onRetry={() => void summaryQuery.refetch()}
          isRetrying={summaryQuery.isFetching}
        />
      ) : null}

      <SubscriptionsCalendarPanel
        calendar={calendar}
        display={display}
        weekStartsOn={screen.weekStartsOn}
        selectedDate={screen.daySheet.open ? screen.daySheet.sheetId : null}
        onSelectDay={(date) => screen.daySheet.setOpen(true, date)}
      />

      <CalendarUpcomingSection
        isEnabled={screen.isEnabled}
        display={display}
        today={screen.today}
        windowDays={screen.windowDays}
        rowActions={listActions}
      />

      <ExpandableFab
        label="Acciones de Suscripciones"
        actions={[
          {
            icon: <ReceiptTextIcon className="size-5" aria-hidden />,
            label: "Añadir suscripción",
            color: "bg-blue-500",
            onClick: () => screen.openNewSubscription(),
          },
        ]}
      />

      <SubscriptionDaySheet
        open={screen.daySheet.open}
        onOpenChange={(open) => screen.daySheet.setOpen(open)}
        date={screen.daySheet.sheetId}
        isEnabled={screen.isEnabled}
        display={display}
        today={screen.today}
        windowDays={screen.windowDays}
        rowActions={listActions}
        onAdd={screen.openNewSubscription}
      />

      <SubscriptionSheet
        open={
          screen.subscriptionSheet.open &&
          (screen.subscriptionSheet.sheetId === null ||
            screen.editingSubscription !== null)
        }
        onOpenChange={screen.subscriptionSheet.setOpen}
        subscription={screen.editingSubscription}
        draft={screen.subscriptionDraft}
        display={display}
      />

      <UpcomingSheet
        open={screen.upcomingSheet.open}
        onOpenChange={screen.upcomingSheet.setOpen}
        isEnabled={screen.isEnabled}
        display={display}
        today={screen.today}
        windowDays={screen.windowDays}
        rowActions={listActions}
      />

      <SubscriptionListActionOverlays
        actions={listActions}
        payment={{
          open: screen.paymentSheet.open,
          onOpenChange: screen.paymentSheet.setOpen,
          subscription: screen.paymentSubscription,
        }}
      />

      <AlertsSheet
        open={screen.alertsSheet.open}
        onOpenChange={screen.alertsSheet.setOpen}
        isEnabled={screen.isEnabled}
        display={display}
        today={screen.today}
        windowDays={screen.windowDays}
      />

      <DetectedSheet
        open={screen.detectedSheet.open}
        onOpenChange={screen.detectedSheet.setOpen}
        isEnabled={screen.isEnabled}
        display={display}
      />
    </div>
  )
}
