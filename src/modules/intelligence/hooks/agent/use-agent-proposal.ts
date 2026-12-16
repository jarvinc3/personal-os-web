"use client"

import { useState } from "react"

import {
  useCancelAgentAction,
  useConfirmAgentAction,
} from "@/src/modules/intelligence/hooks/agent/use-agent-actions"
import {
  describeAgentActionFailure,
  PREVIEW_CHANGED_OUTCOME,
  readActionPreview,
  stateFromActionOutcome,
  type AgentActionPreview,
  type AgentActionState,
  type AgentActionView,
} from "@/src/modules/intelligence/lib/agent/agent-actions"
import type { AgentActionResult } from "@/src/modules/intelligence/types/agent-chat.types"
import { logApiError } from "@/src/shared/lib/feedback/log-api-error"

/** Lo que la tarjeta decide y pinta de una propuesta, tras cada respuesta. */
export type AgentProposalState = {
  state: AgentActionState
  /** La vista previa vigente: cambia si el back respondió `PREVIEW_CHANGED`. */
  preview: AgentActionPreview | null
  /** El back respondió `PREVIEW_CHANGED`: no se aplicó nada y hay que reconfirmar. */
  changed: boolean
  /** El back cerró la propuesta por un fallo: no se aplica otra vez. */
  closed: boolean
  failure: string | null
  isBusy: boolean
  confirm: () => Promise<void>
  cancel: () => Promise<void>
}

/**
 * Confirmar o descartar una propuesta. El estado final lo decide el back; la
 * excepción es `PREVIEW_CHANGED`, que deja la propuesta pendiente con la vista
 * previa nueva para que el usuario confirme sobre lo que ahora ve.
 */
export function useAgentProposal(action: AgentActionView): AgentProposalState {
  const confirmAction = useConfirmAgentAction()
  const cancelAction = useCancelAgentAction()
  const [state, setState] = useState<AgentActionState>(action.state)
  const [preview, setPreview] = useState<AgentActionPreview | null>(
    action.kind === "preview" ? action.preview : null
  )
  const [changed, setChanged] = useState(false)
  const closedOnFailure = action.kind !== "budget"
  const [closed, setClosed] = useState(
    closedOnFailure && action.state === "failed"
  )
  const [failure, setFailure] = useState<string | null>(null)

  const applyConfirmation = (confirmation: AgentActionResult) => {
    if (confirmation.outcome === PREVIEW_CHANGED_OUTCOME) {
      const nextPreview = readActionPreview(confirmation.action)
      if (nextPreview) {
        setPreview(nextPreview)
      }
      setChanged(true)
      return
    }
    const nextState = stateFromActionOutcome(confirmation.outcome)
    setState(nextState)
    if (nextState === "failed" && closedOnFailure) {
      setClosed(true)
    }
  }

  const confirm = async () => {
    setFailure(null)
    try {
      applyConfirmation(await confirmAction.mutateAsync(action.actionId))
    } catch (error) {
      logApiError(error, "agent-action confirm")
      setFailure(describeAgentActionFailure(error))
      setState("failed")
    }
  }

  const cancel = async () => {
    setFailure(null)
    try {
      const cancellation = await cancelAction.mutateAsync(action.actionId)
      setState(stateFromActionOutcome(cancellation.outcome))
    } catch (error) {
      logApiError(error, "agent-action cancel")
      setFailure(describeAgentActionFailure(error))
    }
  }

  return {
    state,
    preview,
    changed,
    closed,
    failure,
    isBusy: confirmAction.isPending || cancelAction.isPending,
    confirm,
    cancel,
  }
}
