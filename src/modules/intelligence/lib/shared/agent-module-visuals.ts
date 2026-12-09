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
  SettingsIcon,
  SparklesIcon,
  type LucideIcon,
} from "lucide-react"

export type AgentModuleVisual = {
  icon: LucideIcon
  accent: string
}

/** Mismo color e icono que la app dueña del dato; sin módulo, el del agente. */
const MODULE_VISUALS: Record<string, AgentModuleVisual> = {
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

const GENERAL_VISUAL: AgentModuleVisual = {
  icon: BrainCircuitIcon,
  accent: "#8b5cf6",
}

export function agentModuleVisual(
  moduleSlug: string | null | undefined
): AgentModuleVisual {
  const slug = moduleSlug?.trim()

  if (!slug) {
    return GENERAL_VISUAL
  }

  return MODULE_VISUALS[slug] ?? GENERAL_VISUAL
}
