"use client"

import { CheckIcon, RotateCcwIcon, XIcon } from "lucide-react"

import type { AgentActionState } from "@/src/modules/intelligence/lib/agent/agent-actions"
import { Button } from "@/src/shared/components/ui/button"
import { ItemActions } from "@/src/shared/components/ui/item"
import { Spinner } from "@/src/shared/components/ui/spinner"

export function AgentActionDecision({
  state,
  failure,
  isBusy,
  onConfirm,
  onCancel,
}: {
  state: AgentActionState
  failure: string | null
  isBusy: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  const canDecide =
    state === "pending" || state === "failed" || state === "forbidden"

  return (
    <>
      {canDecide ? (
        <ItemActions className="flex-col items-stretch gap-2">
          <Button
            type="button"
            className="w-full bg-foreground text-background hover:bg-foreground/90"
            disabled={isBusy}
            onClick={onConfirm}
          >
            {isBusy ? <Spinner data-icon="inline-start" /> : <CheckIcon />}
            {isBusy ? "Aplicando…" : "Aplicar"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={isBusy}
            onClick={onCancel}
          >
            <XIcon />
            Descartar propuesta
          </Button>
        </ItemActions>
      ) : null}

      {state === "failed" && !failure ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          disabled={isBusy}
          onClick={onConfirm}
        >
          <RotateCcwIcon />
          Reintentar
        </Button>
      ) : null}
    </>
  )
}
