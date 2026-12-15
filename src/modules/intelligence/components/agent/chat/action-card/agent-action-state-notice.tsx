"use client"

import type { ReactNode } from "react"
import {
  AlertCircleIcon,
  CheckIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"

import type { AgentActionState } from "@/src/modules/intelligence/lib/agent/agent-actions"
import { Spinner } from "@/src/shared/components/ui/spinner"

type AgentActionStateNoticeProps = {
  state: AgentActionState
  failure: string | null
  /** Qué cambió al aplicarse: cada propuesta lo cuenta a su manera. */
  appliedText: ReactNode
  cancelledText: string
  /**
   * El back cerró la propuesta por un fallo (`FAILED`): no se aplica otra vez y
   * el motivo real no es una petición que se pueda reintentar.
   */
  closed?: boolean
}

export function AgentActionStateNotice({
  state,
  failure,
  appliedText,
  cancelledText,
  closed = false,
}: AgentActionStateNoticeProps) {
  if (failure) {
    return (
      <p className="flex items-start gap-1.5 text-xs text-destructive">
        <AlertCircleIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        {failure}
      </p>
    )
  }

  if (state === "applied") {
    return (
      <p className="flex items-center gap-1.5 text-xs font-medium text-success">
        <CheckIcon className="size-3.5 shrink-0" aria-hidden />
        {appliedText}
      </p>
    )
  }

  if (state === "claimed") {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Spinner className="size-3.5" />
        La propuesta se está aplicando. Espera un momento.
      </p>
    )
  }

  if (state === "cancelled") {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <XIcon className="size-3.5 shrink-0" aria-hidden />
        {cancelledText}
      </p>
    )
  }

  if (closed) {
    return (
      <p className="flex items-start gap-1.5 text-xs text-destructive">
        <TriangleAlertIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        La propuesta falló y ya no se puede aplicar.
      </p>
    )
  }

  return null
}
