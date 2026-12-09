"use client"

import { useAgentUsage } from "@/src/modules/intelligence/hooks/agent/use-agent-usage"
import {
  AGENT_USAGE_LABEL,
  agentUsageAnnouncement,
  agentUsageMeterLabel,
  agentUsageNotice,
} from "@/src/modules/intelligence/lib/agent/agent-usage"
import type { AgentUsage } from "@/src/modules/intelligence/types/agent-chat.types"
import {
  Context,
  ContextContent,
  ContextIcon,
  ContextTrigger,
} from "@/src/shared/components/ai-elements/context"
import { cn } from "@/src/shared/lib/utils"

/**
 * Medidor del cupo diario. Solo porcentaje: ni dinero, ni tokens, ni mensajes.
 * El estado (normal, aviso, agotado) lo entrega el back y decide el color.
 */
export function AgentUsageMeterView({ usage }: { usage: AgentUsage }) {
  const notice = agentUsageNotice(usage)

  return (
    <div
      data-slot="agent-usage-meter"
      data-state={usage.state}
      className="flex w-full min-w-0 flex-col gap-0.5"
    >
      <Context
        used={usage.usedPercent}
        max={100}
        label={AGENT_USAGE_LABEL}
        status={usage.state}
      >
        <ContextTrigger>
          <ContextIcon />
          <span className="tabular-nums">{agentUsageMeterLabel(usage)}</span>
        </ContextTrigger>
        <ContextContent />
      </Context>
      {notice ? (
        <p
          data-slot="agent-usage-notice"
          className={cn(
            "px-1 text-xs leading-snug",
            usage.state === "exhausted" ? "text-destructive" : "text-warning"
          )}
        >
          {notice}
        </p>
      ) : null}
      <span className="sr-only" aria-live="polite">
        {agentUsageAnnouncement(usage.state)}
      </span>
    </div>
  )
}

/** Cargando o con la consulta caída no pinta nada: el chat sigue igual. */
export function AgentUsageMeter() {
  const usageQuery = useAgentUsage(true)

  if (usageQuery.isPending || usageQuery.isError || !usageQuery.data) {
    return null
  }

  return <AgentUsageMeterView usage={usageQuery.data} />
}
