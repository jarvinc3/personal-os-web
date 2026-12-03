"use client"

import { AlertCircleIcon, RotateCcwIcon } from "lucide-react"

import type { AgentChatUiMessage } from "@/src/modules/intelligence/types/agent-chat.types"
import { Button } from "@/src/shared/components/ui/button"

export function AgentChatMessageError({
  error,
  onRetry,
}: {
  error: AgentChatUiMessage["error"]
  onRetry?: () => void
}) {
  return (
    <div className="flex max-w-[92%] flex-col gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 px-3 py-2.5">
      <p className="flex items-start gap-1.5 text-xs font-semibold text-destructive">
        <AlertCircleIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        {error?.title ?? "No se pudo completar la respuesta"}
      </p>
      <p className="text-xs leading-relaxed text-muted-foreground">
        {error?.message ??
          "El agente no terminó de responder. Reintenta este turno."}
      </p>
      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={onRetry}
        >
          <RotateCcwIcon />
          Reintentar
        </Button>
      ) : null}
    </div>
  )
}
