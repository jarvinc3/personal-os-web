"use client"

import { useId, useState } from "react"
import { CheckIcon, RotateCcwIcon } from "lucide-react"

import { useAgentAction } from "@/src/modules/intelligence/hooks/agent/use-agent-action"
import { useUndoAgentAction } from "@/src/modules/intelligence/hooks/agent/use-agent-actions"
import {
  agentActionUndoLineText,
  describeAgentUndoFailure,
} from "@/src/modules/intelligence/lib/agent/agent-action-undo"
import type { AgentBudgetActionView } from "@/src/modules/intelligence/lib/agent/agent-actions"
import { Button } from "@/src/shared/components/ui/button"
import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { logApiError } from "@/src/shared/lib/feedback/log-api-error"

type AgentActionUndoLineViewProps = {
  title: string
  undone: boolean
  undoable: boolean
  blockedReason: string | null
  undoing: boolean
  failure: string | null
  onUndo: () => void
}

/**
 * Una acción aplicada, con su Deshacer. Sin deshacer posible, el botón queda
 * deshabilitado y el motivo del back se lee debajo, también en móvil y teclado.
 */
export function AgentActionUndoLineView({
  title,
  undone,
  undoable,
  blockedReason,
  undoing,
  failure,
  onUndo,
}: AgentActionUndoLineViewProps) {
  const reasonId = useId()
  const showReason = !undone && !undoable && blockedReason !== null

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex w-full min-w-0 flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span
          aria-hidden="true"
          className="flex size-4 shrink-0 items-center justify-center [&_svg:not([class*='size-'])]:size-4"
        >
          {undone ? <RotateCcwIcon /> : <CheckIcon />}
        </span>
        <span className="min-w-0 flex-1 wrap-break-word">
          {agentActionUndoLineText({ title, undone })}
        </span>
        {undone ? null : (
          <Button
            type="button"
            size="xs"
            variant="outline"
            disabled={!undoable || undoing}
            aria-describedby={showReason ? reasonId : undefined}
            onClick={onUndo}
          >
            {undoing ? <Spinner className="size-3" /> : <RotateCcwIcon />}
            {undoing ? "Deshaciendo…" : "Deshacer"}
          </Button>
        )}
      </div>
      {showReason ? (
        <p id={reasonId} className="pl-6 text-xs text-muted-foreground">
          {blockedReason}
        </p>
      ) : null}
      {failure ? (
        <p className="pl-6 text-xs text-destructive">{failure}</p>
      ) : null}
    </div>
  )
}

function AgentActionUndoLine({ action }: { action: AgentBudgetActionView }) {
  const actionQuery = useAgentAction(action.actionId)
  const undoAction = useUndoAgentAction()
  const [failure, setFailure] = useState<string | null>(null)

  if (actionQuery.isPending) {
    return <Skeleton className="h-4 w-56" />
  }

  if (actionQuery.isError) {
    return null
  }

  const detail = actionQuery.data
  const undone = detail.outcome === "UNDONE"

  const handleUndo = async () => {
    setFailure(null)
    try {
      await undoAction.mutateAsync(action.actionId)
    } catch (error) {
      logApiError(error, "agent-action undo")
      setFailure(describeAgentUndoFailure(error))
    }
  }

  return (
    <AgentActionUndoLineView
      title={detail.title}
      undone={undone}
      undoable={detail.undoable}
      blockedReason={detail.undoBlockedReason}
      undoing={undoAction.isPending}
      failure={failure}
      onUndo={() => void handleUndo()}
    />
  )
}

/** Las acciones del turno que ya se aplicaron, cada una con su Deshacer. */
export function AgentChatActionUndoLines({
  actions,
}: {
  actions: readonly AgentBudgetActionView[] | undefined
}) {
  const applied = (actions ?? []).filter((action) => action.state === "applied")

  if (applied.length === 0) {
    return null
  }

  return (
    <div className="flex flex-col gap-2">
      {applied.map((action) => (
        <AgentActionUndoLine key={action.actionId} action={action} />
      ))}
    </div>
  )
}
