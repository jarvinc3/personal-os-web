"use client"

import { GaugeIcon } from "lucide-react"

import { AgentUsageMeterView } from "@/src/modules/intelligence/components/agent/overlay/agent-usage-meter"
import { useAgentUsage } from "@/src/modules/intelligence/hooks/agent/use-agent-usage"
import { resolveAgentUsageSectionState } from "@/src/modules/intelligence/lib/agent/agent-usage"
import { formatUsageReset } from "@/src/modules/intelligence/lib/usage/usage-summary"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Skeleton } from "@/src/shared/components/ui/skeleton"

/**
 * Uso de IA de hoy en Ajustes. Es el mismo medidor del chat, con el mismo
 * endpoint: porcentaje, estado y hora de reinicio. Nunca dinero ni tokens.
 */
export function AgentUsageSection() {
  const usageQuery = useAgentUsage()
  const locale = useFormatLocale()
  const sectionState = resolveAgentUsageSectionState({
    isPending: usageQuery.isPending,
    isError: usageQuery.isError,
    hasData: Boolean(usageQuery.data),
  })

  return (
    <SummarySection
      title="Uso de IA de hoy"
      subtitle="Lo mismo que muestra el chat: el porcentaje del límite diario."
      icon={GaugeIcon}
    >
      {sectionState === "loading" ? (
        <div
          className="flex flex-col gap-2 p-3"
          aria-label="Cargando el uso de IA"
        >
          <Skeleton className="h-9 w-44 rounded-lg" />
          <Skeleton className="h-3 w-56 rounded-full" />
        </div>
      ) : null}

      {sectionState === "error" ? (
        <ErrorState
          message="No se pudo cargar el uso de IA de hoy."
          onRetry={() => void usageQuery.refetch()}
          isRetrying={usageQuery.isFetching}
        />
      ) : null}

      {sectionState === "ready" && usageQuery.data ? (
        <div className="flex flex-col gap-2 p-3">
          <AgentUsageMeterView usage={usageQuery.data} />
          <p className="px-1 text-xs text-muted-foreground">
            {`Se reinicia el ${formatUsageReset(new Date(usageQuery.data.resetAt), locale)}.`}
          </p>
        </div>
      ) : null}
    </SummarySection>
  )
}
