"use client"

import {
  AlertCircleIcon,
  ChartPieIcon,
  CheckIcon,
  RotateCcwIcon,
  XIcon,
} from "lucide-react"
import { useState } from "react"

import { ApiError } from "@/src/config/api-client.utils"
import {
  formatFinanceAmount,
  formatFinanceMoney,
  parseFinanceMoney,
  useFinanceEnabled,
} from "@/src/modules/finance"
import {
  useCancelAgentAction,
  useConfirmAgentAction,
} from "@/src/modules/intelligence/hooks/use-agent-actions"
import {
  stateFromActionOutcome,
  type AgentActionState,
  type AgentBudgetActionView,
} from "@/src/modules/intelligence/lib/agent-actions"
import type { AgentActionResult } from "@/src/modules/intelligence/types/agent-chat.types"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { logApiError } from "@/src/shared/lib/log-api-error"
import { cn } from "@/src/shared/lib/utils"

const STATE_LABEL: Record<AgentActionState, string> = {
  pending: "Pendiente",
  applying: "Aplicando",
  applied: "Aplicada",
  claimed: "En proceso",
  cancelled: "Descartada",
  failed: "Falló",
  forbidden: "No permitida",
}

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

function progressFor(
  spent: number | null,
  limit: number | null
): number | null {
  if (spent === null || limit === null || limit <= 0) {
    return null
  }
  return Math.min(100, Math.max(0, (spent / limit) * 100))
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
  const spent = parseFinanceMoney(action.spentAmount)
  const currentLimit = parseFinanceMoney(action.currentLimit)
  const proposedLimit = parseFinanceMoney(action.proposedLimit)
  const progress = progressFor(spent, proposedLimit)
  const isOver = spent !== null && currentLimit !== null && spent > currentLimit
  const canDecide =
    state === "pending" || state === "failed" || state === "forbidden"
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
          <Badge
            variant={
              state === "applied"
                ? "success"
                : state === "cancelled"
                  ? "secondary"
                  : "danger"
            }
          >
            {STATE_LABEL[state]}
          </Badge>
        ) : null}
      </div>

      <div className="grid grid-cols-2 items-end gap-3">
        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground">Gastado</p>
          <p
            className={cn(
              "text-[13.5px] font-semibold whitespace-nowrap tabular-nums",
              isOver && "text-destructive"
            )}
          >
            {formatFinanceMoney(action.spentAmount, display)}
          </p>
        </div>
        <div className="min-w-0 text-right">
          <p className="text-[11px] text-muted-foreground">
            Tope actual → nuevo
          </p>
          <p className="text-[13.5px] font-semibold whitespace-nowrap tabular-nums">
            {formatFinanceMoney(action.currentLimit, display)} →{" "}
            {formatFinanceAmount(action.proposedLimit, display)}
          </p>
        </div>
      </div>

      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
        role="img"
        aria-label={
          progress === null
            ? "Sin datos de avance"
            : `Gastado ${Math.round(progress)}% del tope propuesto`
        }
      >
        <span
          className={cn(
            "block h-full rounded-full",
            isOver ? "bg-destructive" : "bg-warning"
          )}
          style={{ width: `${progress ?? 0}%` }}
        />
      </div>

      <p className="text-[12.5px] leading-relaxed text-muted-foreground">
        {action.reason ??
          "El agente propone ajustar el tope de esta categoría. Confirma para aplicarlo."}
      </p>

      {failure ? (
        <p className="flex items-start gap-1.5 text-xs text-destructive">
          <AlertCircleIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {failure}
        </p>
      ) : null}

      {state === "applied" ? (
        <p className="flex items-center gap-1.5 text-xs font-medium text-success">
          <CheckIcon className="size-3.5 shrink-0" aria-hidden />
          Tope actualizado a {formatFinanceMoney(action.proposedLimit, display)}
          .
        </p>
      ) : null}

      {state === "claimed" ? (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Spinner className="size-3.5" />
          La propuesta se está aplicando. Espera un momento.
        </p>
      ) : null}

      {state === "cancelled" ? (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <XIcon className="size-3.5 shrink-0" aria-hidden />
          Propuesta descartada. No se cambió el tope.
        </p>
      ) : null}

      {canDecide ? (
        <ItemActions className="flex-col items-stretch gap-2">
          <Button
            type="button"
            className="w-full bg-foreground text-background hover:bg-foreground/90"
            disabled={isBusy}
            onClick={() => void handleConfirm()}
          >
            {isBusy ? <Spinner data-icon="inline-start" /> : <CheckIcon />}
            {isBusy ? "Aplicando…" : "Aplicar"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={isBusy}
            onClick={() => void handleCancel()}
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
          onClick={() => void handleConfirm()}
        >
          <RotateCcwIcon />
          Reintentar
        </Button>
      ) : null}
    </Item>
  )
}
