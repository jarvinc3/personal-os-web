"use client"

import { agentModuleVisual } from "@/src/modules/intelligence/lib/shared/agent-module-visuals"
import { SettingsRow } from "@/src/modules/settings/components/layout/settings-row"
import type { AgentMemory } from "@/src/modules/intelligence/types/memories.types"
import { Badge } from "@/src/shared/components/ui/badge"

type AgentMemoryRowProps = {
  memory: AgentMemory
}

export function AgentMemoryRow({ memory }: AgentMemoryRowProps) {
  const visual = agentModuleVisual(memory.moduleSlug)

  return (
    <SettingsRow
      label={memory.content}
      icon={visual.icon}
      accent={visual.accent}
      chevron={false}
      trailing={
        memory.unused ? (
          <Badge
            variant="outline"
            title="El agente no lo usa desde hace seis meses"
          >
            Sin usar
          </Badge>
        ) : undefined
      }
    />
  )
}
