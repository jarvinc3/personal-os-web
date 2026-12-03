"use client"

import { ChartPieIcon } from "lucide-react"

import type { AgentActionState } from "@/src/modules/intelligence/lib/agent-actions"
import type { AgentBudgetActionView } from "@/src/modules/intelligence/lib/agent-actions"
import { Badge } from "@/src/shared/components/ui/badge"
import {
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"

const STATE_BADGE_VARIANT = {
  pending: "secondary",
  applying: "secondary",
  applied: "success",
  claimed: "warning",
  cancelled: "secondary",
  failed: "danger",
  forbidden: "danger",
} as const satisfies Record<
  AgentActionState,
  "secondary" | "success" | "warning" | "danger"
>

const STATE_LABEL: Record<AgentActionState, string> = {
  pending: "Pendiente",
  applying: "Aplicando",
  applied: "Aplicada",
  claimed: "En proceso",
  cancelled: "Descartada",
  failed: "Falló",
  forbidden: "No permitida",
}

export function AgentActionCardHeader({
  action,
  state,
}: {
  action: AgentBudgetActionView
  state: AgentActionState
}) {
  return (
    <div className="flex min-w-0 items-start gap-2.5">
      <ItemMedia
        variant="icon"
        className="size-8 bg-primary/10 text-primary group-data-[size=sm]/item:size-8"
      >
        <ChartPieIcon />
      </ItemMedia>
      <ItemContent className="gap-0.5">
        <ItemTitle className="line-clamp-2 text-[13.5px]">
          Presupuesto {action.categoryName}
        </ItemTitle>
        <ItemDescription className="text-[11.5px]">
          {action.periodLabel ?? "Propuesta del agente"}
        </ItemDescription>
      </ItemContent>
      {state !== "pending" && state !== "applying" ? (
        <Badge variant={STATE_BADGE_VARIANT[state]}>{STATE_LABEL[state]}</Badge>
      ) : null}
    </div>
  )
}
