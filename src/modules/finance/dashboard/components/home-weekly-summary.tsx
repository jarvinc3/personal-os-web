"use client"

import { useWeeklySummaryData } from "@/src/modules/finance/dashboard/hooks/use-weekly-summary-data"
import { homeWeeklySummaryView } from "@/src/modules/finance/dashboard/lib/home-weekly-summary-view"
import { WeeklySummaryBody } from "@/src/modules/finance/dashboard/components/weekly-summary-body"
import { WeeklySummarySkeleton } from "@/src/modules/finance/dashboard/components/weekly-summary-skeleton"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { getModule } from "@/src/shared/constants/module-registry"
import { CalendarDaysIcon } from "lucide-react"

const MODULE_ACCENT = getModule("finance").accent

export function FinanceHomeWeeklySummary() {
  const {
    isEnabled,
    summary,
    display,
    cards,
    accounts,
    loans,
    budgets,
    error,
    isRetrying,
    retry,
  } = useWeeklySummaryData()
  const view = homeWeeklySummaryView({ error, summary, display })

  if (!isEnabled) {
    return null
  }

  return (
    <SummarySection
      icon={CalendarDaysIcon}
      title="Resumen semanal"
      color={MODULE_ACCENT}
    >
      {view.kind === "error" ? (
        <ErrorState
          message={view.message}
          onRetry={retry}
          isRetrying={isRetrying}
        />
      ) : null}
      {view.kind === "loading" ? <WeeklySummarySkeleton /> : null}
      {view.kind === "ready" ? (
        <WeeklySummaryBody
          summary={view.summary}
          display={view.display}
          cards={cards}
          accounts={accounts}
          loans={loans}
          budgets={budgets}
        />
      ) : null}
    </SummarySection>
  )
}
