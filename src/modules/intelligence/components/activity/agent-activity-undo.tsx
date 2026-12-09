"use client"

import { RotateCcwIcon } from "lucide-react"
import { useId } from "react"

import type { AgentActivityUndoState } from "@/src/modules/intelligence/lib/activity/agent-activity"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"

type AgentActivityUndoProps = {
  undoState: Exclude<AgentActivityUndoState, "hidden">
  blockedReason: string | null
  undoing: boolean
  onUndo: () => void
}

/**
 * Deshacer de una fila. Si el back no lo permite, el botón queda deshabilitado
 * y el motivo se lee debajo, enlazado con `aria-describedby` para el teclado.
 */
export function AgentActivityUndo({
  undoState,
  blockedReason,
  undoing,
  onUndo,
}: AgentActivityUndoProps) {
  const reasonId = useId()
  const blocked = undoState === "blocked"
  const showReason = blocked && blockedReason !== null

  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        type="button"
        size="xs"
        variant="outline"
        disabled={blocked || undoing}
        aria-describedby={showReason ? reasonId : undefined}
        onClick={onUndo}
      >
        {undoing ? <Spinner className="size-3" /> : <RotateCcwIcon />}
        {undoing ? "Deshaciendo…" : "Deshacer"}
      </Button>
      {showReason ? (
        <p
          id={reasonId}
          className="text-xs leading-relaxed text-muted-foreground"
        >
          {blockedReason}
        </p>
      ) : null}
    </div>
  )
}
