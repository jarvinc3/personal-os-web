"use client"

import { useState } from "react"

import { ApiError } from "@/src/config/api-client.utils"
import { useFinanceEnabled } from "@/src/modules/finance"
import {
  useCancelAgentAction,
  useConfirmAgentAction,
} from "@/src/modules/intelligence/hooks/agent/use-agent-actions"
import { AgentActionAmounts } from "@/src/modules/intelligence/components/agent/chat/agent-action-amounts"
import { AgentActionCardHeader } from "@/src/modules/intelligence/components/agent/chat/agent-action-card-header"
import { AgentActionDecision } from "@/src/modules/intelligence/components/agent/chat/agent-action-decision"
import { AgentActionStateNotice } from "@/src/modules/intelligence/components/agent/chat/agent-action-state-notice"
import {
  stateFromActionOutcome,
  type AgentActionState,
  type AgentBudgetActionView,
} from "@/src/modules/intelligence/lib/agent/agent-actions"
import { Item } from "@/src/shared/components/ui/item"
import { logApiError } from "@/src/shared/lib/feedback/log-api-error"
import { cn } from "@/src/shared/lib/utils"

function describeActionFailure(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 404) {
      return "La propuesta ya no existe."
    }
    if (error.status === 409) {
      return "La propuesta ya no está pendiente. Recarga la conversación."
    }
    return error.message
  }
  return "No se pudo completar la operación. Inténtalo otra vez."
}

type AgentActionCardProps = {
  action: AgentBudgetActionView
  compact?: boolean
}

export function AgentActionCard({
  action,
  compact = false,
}: AgentActionCardProps) {
  const { config, formatLocale } = useFinanceEnabled()
  const confirmAction = useConfirmAgentAction()
  const cancelAction = useCancelAgentAction()
  const [outcome, setOutcome] = useState<AgentActionState | null>(null)
  const [failure, setFailure] = useState<string | null>(null)

  const state = outcome ?? action.state
  const display = {
    currency: action.currency ?? config.baseCurrency,
    // La card es un resumen compacto, como el mockup: sin centavos.
    showCents: false,
    compactNumbers: false,
    locale: formatLocale,
  }
  const isBusy = confirmAction.isPending || cancelAction.isPending

  const handleConfirm = async () => {
    setFailure(null)
    try {
      const actionResult = await confirmAction.mutateAsync(action.actionId)
      setOutcome(stateFromActionOutcome(actionResult.outcome))
    } catch (error) {
      logApiError(error, "agent-action confirm")
      setFailure(describeActionFailure(error))
      setOutcome("failed")
    }
  }

  const handleCancel = async () => {
    setFailure(null)
    try {
      const actionResult = await cancelAction.mutateAsync(action.actionId)
      setOutcome(stateFromActionOutcome(actionResult.outcome))
    } catch (error) {
      logApiError(error, "agent-action cancel")
      setFailure(describeActionFailure(error))
    }
  }

  return (
    <Item
      variant="outline"
      className={cn(
        "flex-col items-stretch gap-2.5 rounded-2xl bg-card/90 p-3 shadow-sm",
        compact && "p-2.5"
      )}
    >
      <AgentActionCardHeader action={action} state={state} />

      <AgentActionAmounts action={action} display={display} />

      <p className="text-[12.5px] leading-relaxed text-muted-foreground">
        {action.reason ??
          "El agente propone ajustar el tope de esta categoría. Confirma para aplicarlo."}
      </p>

      <AgentActionStateNotice
        state={state}
        failure={failure}
        display={display}
        proposedLimit={action.proposedLimit}
      />

      <AgentActionDecision
        state={state}
        failure={failure}
        isBusy={isBusy}
        onConfirm={() => void handleConfirm()}
        onCancel={() => void handleCancel()}
      />
    </Item>
  )
}
