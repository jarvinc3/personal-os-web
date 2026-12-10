import type { VariantProps } from "class-variance-authority"

import { badgeVariants } from "@/src/shared/components/ui/badge"

export type PlanningProgressTone =
  "primary" | "success" | "warning" | "danger" | "info"

/** Variante de la card; la galería /settings/appearance/cards la pinta (#272). */
export type PlanningProgressVariant = "full" | "compact" | "inline"

type BadgeVariant = VariantProps<typeof badgeVariants>["variant"]

export type PlanningProgressBadge = {
  label: string
  variant?: BadgeVariant
}

export const TONE_STROKE: Record<PlanningProgressTone, string> = {
  primary: "stroke-primary",
  success: "stroke-success",
  warning: "stroke-warning",
  danger: "stroke-destructive",
  info: "stroke-info",
}

export const TONE_COLOR: Record<PlanningProgressTone, string> = {
  primary: "var(--primary)",
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--destructive)",
  info: "var(--info)",
}

export const TONE_ICON: Record<PlanningProgressTone, string> = {
  primary: "bg-primary/15 text-primary",
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  danger: "bg-destructive/15 text-destructive",
  info: "bg-info/15 text-info",
}

export function clampPct(value: number): number {
  return Math.min(100, Math.max(0, value))
}
