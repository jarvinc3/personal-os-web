"use client"

import { HistoryIcon } from "lucide-react"
import { useCallback, useMemo, useState } from "react"

import { AgentActivityFilters } from "@/src/modules/intelligence/components/activity/agent-activity-filters"
import { AgentActivityRow } from "@/src/modules/intelligence/components/activity/agent-activity-row"
import {
  AgentActivityEmpty,
  AgentActivityError,
  AgentActivityLoading,
} from "@/src/modules/intelligence/components/activity/agent-activity-states"
import { resolveAgentActivitySectionState } from "@/src/modules/intelligence/lib/activity/agent-activity"
import {
  ALL_AGENT_ACTIVITY_MODULES,
  ALL_AGENT_ACTIVITY_STATES,
  agentActivityModuleOptions,
  agentActivityStateOptions,
  isAgentActivityStateFilter,
  type AgentActivityStateFilter,
} from "@/src/modules/intelligence/lib/activity/agent-activity-filters"
import { useAgentActivity } from "@/src/modules/intelligence/hooks/activity/use-agent-activity"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { InfiniteListErrorFooter } from "@/src/shared/components/feedback/infinite-list-error-footer"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { ItemGroup } from "@/src/shared/components/ui/item"
import { resolveInfiniteListErrorState } from "@/src/shared/lib/feedback/infinite-list-error"

const STATE_OPTIONS = agentActivityStateOptions()

export function AgentActivitySection() {
  const locale = useFormatLocale()
  const [module, setModule] = useState<string>(ALL_AGENT_ACTIVITY_MODULES)
  const [state, setState] = useState<AgentActivityStateFilter>(
    ALL_AGENT_ACTIVITY_STATES
  )
  const activityQuery = useAgentActivity({ module, state })
  const items = useMemo(
    () => activityQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [activityQuery.data?.pages]
  )
  const sectionState = resolveAgentActivitySectionState({
    isPending: activityQuery.isPending,
    isError: activityQuery.isError,
    itemCount: items.length,
  })
  const pageErrorState = resolveInfiniteListErrorState({
    hasError: activityQuery.isError,
    itemCount: items.length,
  })
  const moduleOptions = useMemo(
    () => agentActivityModuleOptions({ items, selectedModule: module }),
    [items, module]
  )
  const hasFilters =
    module !== ALL_AGENT_ACTIVITY_MODULES || state !== ALL_AGENT_ACTIVITY_STATES

  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isFetching,
  } = activityQuery
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage()
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])
  const clearFilters = useCallback(() => {
    setModule(ALL_AGENT_ACTIVITY_MODULES)
    setState(ALL_AGENT_ACTIVITY_STATES)
  }, [])

  return (
    <SummarySection
      title="Actividad del agente"
      subtitle="Lo que el agente hizo con tus datos, con su antes y después."
      icon={HistoryIcon}
    >
      <AgentActivityFilters
        module={module}
        state={state}
        moduleOptions={moduleOptions}
        stateOptions={STATE_OPTIONS}
        onModuleChange={setModule}
        onStateChange={(next) => {
          if (isAgentActivityStateFilter(next)) {
            setState(next)
          }
        }}
      />

      {sectionState === "loading" ? <AgentActivityLoading /> : null}

      {sectionState === "error" ? (
        <AgentActivityError
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : null}

      {sectionState === "empty" ? (
        <AgentActivityEmpty
          filtered={hasFilters}
          onClearFilters={clearFilters}
        />
      ) : null}

      {sectionState === "ready" ? (
        <>
          <ItemGroup className="gap-0 divide-y divide-border/60">
            {items.map((item) => (
              <AgentActivityRow key={item.id} item={item} locale={locale} />
            ))}
          </ItemGroup>
          {pageErrorState === "inline" ? (
            <InfiniteListErrorFooter
              title="No se pudieron cargar más acciones"
              isRetrying={isFetchingNextPage}
              onRetry={loadMore}
            />
          ) : (
            <InfiniteListSentinel
              hasNextPage={hasNextPage}
              isFetchingNextPage={isFetchingNextPage}
              onLoadMore={loadMore}
              idleLabel="Cargar más acciones"
            />
          )}
        </>
      ) : null}
    </SummarySection>
  )
}
