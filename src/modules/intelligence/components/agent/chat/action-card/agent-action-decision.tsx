"use client"

import { CheckIcon, RotateCcwIcon, XIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import { ItemActions } from "@/src/shared/components/ui/item"
import { Spinner } from "@/src/shared/components/ui/spinner"

type AgentActionDecisionProps = {
  /** La propuesta todavía admite un intento: Aplicar y Descartar. */
  showDecide: boolean
  /** Un fallo que se puede reintentar, como los de hoy. */
  showRetry: boolean
  isBusy: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function AgentActionDecision({
  showDecide,
  showRetry,
  isBusy,
  onConfirm,
  onCancel,
}: AgentActionDecisionProps) {
  return (
    <>
      {showDecide ? (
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

      {showRetry ? (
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
