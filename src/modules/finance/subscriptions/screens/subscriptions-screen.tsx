"use client"

import { ReceiptTextIcon } from "lucide-react"

import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { SubscriptionFiltersSheet } from "@/src/modules/finance/subscriptions/components/list/subscription-filters-sheet"
import { SubscriptionsHero } from "@/src/modules/finance/subscriptions/components/list/subscriptions-hero"
import { SubscriptionsList } from "@/src/modules/finance/subscriptions/components/list/subscriptions-list"
import { AlertsSheet } from "@/src/modules/finance/subscriptions/components/sheets/alerts-sheet"
import { DetectedSheet } from "@/src/modules/finance/subscriptions/components/sheets/detected-sheet"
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
  const { summaryQuery, summary, display } = screen

  return (
    <div className="flex flex-col gap-5">
      <SubscriptionsHero
        monthlyCost={summary?.monthlyCost ?? "0"}
        annualCost={summary?.annualCost ?? "0"}
        activeCount={summary?.activeCount ?? 0}
        byCurrency={summary?.byCurrency ?? []}
        baseCurrency={summary?.baseCurrency ?? display.currency}
        badges={screen.badges}
        loading={summaryQuery.isPending && !summary}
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

      <SubscriptionsList
        isEnabled={screen.isEnabled}
        filters={screen.filters}
        onChange={screen.applyFilters}
        display={display}
        today={screen.today}
        windowDays={screen.windowDays}
        groupBy={screen.config.subscriptions.groupBy}
        onOpenFilters={() => screen.filtersSheet.setOpen(true)}
      />

      <ExpandableFab
        label="Acciones de Suscripciones"
        actions={[
          {
            icon: <ReceiptTextIcon className="size-5" aria-hidden />,
            label: "Añadir suscripción",
            color: "bg-blue-500",
            onClick: () => screen.subscriptionSheet.setOpen(true, null),
          },
        ]}
      />

      <SubscriptionSheet
        open={screen.subscriptionSheet.open}
        onOpenChange={screen.subscriptionSheet.setOpen}
        subscription={null}
        display={display}
      />

      <UpcomingSheet
        open={screen.upcomingSheet.open}
        onOpenChange={screen.upcomingSheet.setOpen}
        isEnabled={screen.isEnabled}
        display={display}
        today={screen.today}
        windowDays={screen.windowDays}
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

      <SubscriptionFiltersSheet
        open={screen.filtersSheet.open}
        onOpenChange={screen.filtersSheet.setOpen}
        isEnabled={screen.isEnabled}
        filters={screen.filters}
        onChange={screen.applyFilters}
        display={display}
      />
    </div>
  )
}
