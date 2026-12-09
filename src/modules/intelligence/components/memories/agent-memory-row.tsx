"use client"

import {
  BarChart3Icon,
  BellIcon,
  BrainCircuitIcon,
  BriefcaseBusinessIcon,
  CalendarIcon,
  HeartPulseIcon,
  HouseIcon,
  LifeBuoyIcon,
  MonitorIcon,
  PencilIcon,
  SettingsIcon,
  SparklesIcon,
  Trash2Icon,
  type LucideIcon,
} from "lucide-react"

import { SettingsRow } from "@/src/modules/settings/components/layout/settings-row"
import type { AgentMemory } from "@/src/modules/intelligence/types/memories.types"
import { Button } from "@/src/shared/components/ui/button"

type MemoryModuleVisual = {
  icon: LucideIcon
  accent: string
}

/** Mismo color e icono que la app dueña del dato; generales, el del agente. */
const MODULE_VISUALS: Record<string, MemoryModuleVisual> = {
  finance: { icon: BarChart3Icon, accent: "#10B981" },
  agenda: { icon: CalendarIcon, accent: "#3B82F6" },
  projects: { icon: BriefcaseBusinessIcon, accent: "#8B5CF6" },
  health: { icon: HeartPulseIcon, accent: "#EF4444" },
  "keep-awake": { icon: MonitorIcon, accent: "#45AAF2" },
  intelligence: { icon: SparklesIcon, accent: "#8b5cf6" },
  settings: { icon: SettingsIcon, accent: "#64748B" },
  home: { icon: HouseIcon, accent: "#037cff" },
  notifications: { icon: BellIcon, accent: "#dc95fd" },
  help: { icon: LifeBuoyIcon, accent: "#0EA5E9" },
}

const GENERAL_VISUAL: MemoryModuleVisual = {
  icon: BrainCircuitIcon,
  accent: "#8b5cf6",
}

export function agentMemoryModuleVisual(
  moduleSlug: string | null | undefined
): MemoryModuleVisual {
  const slug = moduleSlug?.trim()

  if (!slug) {
    return GENERAL_VISUAL
  }

  return MODULE_VISUALS[slug] ?? GENERAL_VISUAL
}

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
  const visual = agentMemoryModuleVisual(memory.moduleSlug)

  return (
    <SettingsRow
      label={memory.content}
      icon={visual.icon}
      accent={visual.accent}
      chevron={false}
      trailing={
        <>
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
