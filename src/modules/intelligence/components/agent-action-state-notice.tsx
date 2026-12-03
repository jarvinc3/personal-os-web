"use client"

import { AlertCircleIcon, CheckIcon, XIcon } from "lucide-react"

import {
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance"
import type { AgentActionState } from "@/src/modules/intelligence/lib/agent-actions"
import { Spinner } from "@/src/shared/components/ui/spinner"

type AgentActionStateNoticeProps = {
  state: AgentActionState
  failure: string | null
  display: FinanceMoneyDisplay
  proposedLimit: string | number | null
}

export function AgentActionStateNotice({
  state,
  failure,
  display,
  proposedLimit,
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
        Tope actualizado a {formatFinanceMoney(proposedLimit, display)}.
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
        Propuesta descartada. No se cambió el tope.
      </p>
    )
  }

  return null
}
