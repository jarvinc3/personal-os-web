"use client"

import { PencilIcon, Trash2Icon } from "lucide-react"

import { agentModuleVisual } from "@/src/modules/intelligence/lib/shared/agent-module-visuals"
import { SettingsRow } from "@/src/modules/settings/components/layout/settings-row"
import type { AgentMemory } from "@/src/modules/intelligence/types/memories.types"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"

type AgentMemoryRowProps = {
  memory: AgentMemory
  onEdit: () => void
  onDelete: () => void
}

export function AgentMemoryRow({
  memory,
  onEdit,
  onDelete,
}: AgentMemoryRowProps) {
  const visual = agentModuleVisual(memory.moduleSlug)

  return (
    <SettingsRow
      label={memory.content}
      icon={visual.icon}
      accent={visual.accent}
      chevron={false}
      trailing={
        <>
          {memory.unused ? (
            <Badge
              variant="outline"
              title="El agente no lo usa desde hace seis meses"
            >
              Sin usar
            </Badge>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Editar «${memory.content}»`}
            onClick={onEdit}
          >
            <PencilIcon aria-hidden />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-destructive hover:text-destructive"
            aria-label={`Borrar «${memory.content}»`}
            onClick={onDelete}
          >
            <Trash2Icon aria-hidden />
          </Button>
        </>
      }
    />
  )
}
