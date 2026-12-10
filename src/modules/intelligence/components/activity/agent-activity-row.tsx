"use client"

import type { ComponentProps } from "react"

import { AgentActivityUndo } from "@/src/modules/intelligence/components/activity/agent-activity-undo"
import { useUndoAgentAction } from "@/src/modules/intelligence/hooks/agent/use-agent-actions"
import {
  AGENT_ACTIVITY_ORIGIN_LABELS,
  AGENT_ACTIVITY_STATE_LABELS,
  agentActivityBlockedReason,
  agentActivityModelText,
  agentActivityState,
  agentActivityUndoState,
} from "@/src/modules/intelligence/lib/activity/agent-activity"
import { agentModuleLabel } from "@/src/modules/intelligence/lib/shared/agent-module-label"
import { agentModuleVisual } from "@/src/modules/intelligence/lib/shared/agent-module-visuals"
import { describeAgentUndoFailure } from "@/src/modules/intelligence/lib/agent/agent-action-undo"
import type {
  AgentActivityItem,
  AgentActivityState,
} from "@/src/modules/intelligence/types/agent-activity.types"
import { Badge } from "@/src/shared/components/ui/badge"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { formatDateTime } from "@/src/shared/lib/format/date-format"

type BadgeVariant = NonNullable<ComponentProps<typeof Badge>["variant"]>

const STATE_BADGE_VARIANTS: Record<AgentActivityState, BadgeVariant> = {
  pending: "warning",
  running: "warning",
  applied: "success",
  failed: "danger",
  cancelled: "secondary",
  undone: "outline",
}

type AgentActivityRowProps = {
  item: AgentActivityItem
  locale: string
}

export function AgentActivityRow({ item, locale }: AgentActivityRowProps) {
  const undoAction = useUndoAgentAction()
  const visual = agentModuleVisual(item.targetModule)
  const ModuleIcon = visual.icon
  const state = agentActivityState(item)
  const undoState = agentActivityUndoState(item)

  const handleUndo = async () => {
    try {
      await undoAction.mutateAsync(item.id)
      appToast.success({ text1: "Acción deshecha" })
    } catch (error) {
      appToast.error({ text1: describeAgentUndoFailure(error) })
    }
  }

  return (
    <Item variant="plain" className="items-start gap-3 py-3">
      <ItemMedia
        variant="icon"
        className="size-8 rounded-md"
        style={{ backgroundColor: `${visual.accent}20`, color: visual.accent }}
      >
        <ModuleIcon aria-hidden />
      </ItemMedia>
      <ItemContent className="gap-1">
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
          <ItemTitle className="text-sm break-words">{item.title}</ItemTitle>
          <Badge variant={STATE_BADGE_VARIANTS[state]}>
            {AGENT_ACTIVITY_STATE_LABELS[state]}
          </Badge>
        </div>
        <ItemDescription className="text-xs">
          {agentModuleLabel(item.targetModule)} ·{" "}
          {AGENT_ACTIVITY_ORIGIN_LABELS[item.origin]} ·{" "}
          {formatDateTime(item.createdAt, locale)}
        </ItemDescription>
        <ItemDescription className="text-xs">
          {agentActivityModelText(item)}
        </ItemDescription>
        {undoState === "hidden" ? null : (
          <AgentActivityUndo
            undoState={undoState}
            blockedReason={
              undoState === "blocked" ? agentActivityBlockedReason(item) : null
            }
            undoing={undoAction.isPending}
            onUndo={() => void handleUndo()}
          />
        )}
      </ItemContent>
    </Item>
  )
}
