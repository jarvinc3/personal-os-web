"use client"

import { AlertCircleIcon, RotateCcwIcon } from "lucide-react"
import { useSearchParams } from "next/navigation"

import { AgentActionCard } from "@/src/modules/intelligence/components/agent/chat/action-card/agent-action-card"
import { AGENT_CHAT_ACTION_PARAM } from "@/src/modules/intelligence/constants/agent-chat"
import { useAgentAction } from "@/src/modules/intelligence/hooks/agent/use-agent-action"
import { readAgentActionView } from "@/src/modules/intelligence/lib/agent/agent-actions"
import { isMissingAgentAction } from "@/src/modules/intelligence/lib/agent/agent-notification-action"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"

/**
 * Propuesta que se abrió desde su notificación (`?action=`): se pinta la misma
 * tarjeta «Aplicar» del chat, con su estado final si ya se resolvió.
 */
export function AgentNotificationActionPanel() {
  const actionId = useSearchParams().get(AGENT_CHAT_ACTION_PARAM)

  if (!actionId) {
    return null
  }
  return <RequestedAgentAction actionId={actionId} />
}

function RequestedAgentAction({ actionId }: { actionId: string }) {
  const actionQuery = useAgentAction(actionId)

  if (actionQuery.isPending) {
    return (
      <p
        className="flex items-center gap-2 px-4 py-2 text-xs text-muted-foreground"
        aria-live="polite"
      >
        <Spinner className="size-3.5" />
        Cargando la propuesta…
      </p>
    )
  }

  if (actionQuery.isError) {
    if (isMissingAgentAction(actionQuery.error)) {
      return <AgentActionNotice text="La propuesta ya no existe." />
    }
    return (
      <div className="flex flex-col items-start gap-2 px-4 py-2">
        <p className="flex items-start gap-1.5 text-xs text-destructive">
          <AlertCircleIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          No pudimos cargar la propuesta. Inténtalo otra vez.
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void actionQuery.refetch()}
        >
          <RotateCcwIcon />
          Reintentar
        </Button>
      </div>
    )
  }

  const action = readAgentActionView(actionQuery.data)
  if (!action) {
    return (
      <AgentActionNotice text="Esta propuesta no se puede aplicar desde el chat." />
    )
  }

  return (
    <div className="px-3 pb-2">
      <AgentActionCard action={action} />
    </div>
  )
}

function AgentActionNotice({ text }: { text: string }) {
  return (
    <p className="flex items-start gap-1.5 px-4 py-2 text-xs text-muted-foreground">
      <AlertCircleIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      {text}
    </p>
  )
}
