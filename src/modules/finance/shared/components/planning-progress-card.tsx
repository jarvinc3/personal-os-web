"use client"

import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import { planningProgressClassName } from "@/src/modules/finance/shared/components/planning-progress/planning-progress-classes"
import { PlanningProgressCompact } from "@/src/modules/finance/shared/components/planning-progress/planning-progress-compact"
import { PlanningProgressFrame } from "@/src/modules/finance/shared/components/planning-progress/planning-progress-frame"
import { PlanningProgressFigures } from "@/src/modules/finance/shared/components/planning-progress/planning-progress-figures"
import { PlanningProgressHeadline } from "@/src/modules/finance/shared/components/planning-progress/planning-progress-headline"
import { PlanningProgressInline } from "@/src/modules/finance/shared/components/planning-progress/planning-progress-inline"
import { PlanningProgressSelectionMark } from "@/src/modules/finance/shared/components/planning-progress/planning-progress-selection-mark"
import {
  clampPct,
  type PlanningProgressBadge,
  type PlanningProgressTone,
  type PlanningProgressVariant,
} from "@/src/modules/finance/shared/components/planning-progress/planning-progress-tone"

export type {
  PlanningProgressBadge,
  PlanningProgressTone,
  PlanningProgressVariant,
} from "@/src/modules/finance/shared/components/planning-progress/planning-progress-tone"

export type PlanningProgressCardProps = {
  title: string
  description?: ReactNode
  icon?: LucideIcon
  leading?: ReactNode
  tone?: PlanningProgressTone
  accentColor?: string | null
  /** Solid wash for product cards that belong to an institution. */
  surfaceColor?: string | null
  decoration?: ReactNode
  badge?: PlanningProgressBadge
  progress: number | null
  /** What the ring percentage measures, under the ring. */
  progressHint?: string
  currentHint: string
  currentLabel: ReactNode
  targetHint: string
  targetLabel: ReactNode
  caption?: ReactNode
  href?: string
  onPress?: () => void
  /** Present only while the list is picking cobros; adds the round check. */
  selection?: { selected: boolean; dimmed?: boolean }
  onLongPress?: () => void
  disabled?: boolean
  /** Ring and check mark while the card is picked in a selector. */
  selected?: boolean
  variant?: PlanningProgressVariant
}

export function PlanningProgressCard({
  title,
  description,
  icon: Icon,
  leading,
  tone = "info",
  accentColor,
  surfaceColor,
  decoration,
  badge,
  progress,
  progressHint,
  currentHint,
  currentLabel,
  targetHint,
  targetLabel,
  caption,
  href,
  onPress,
  selection,
  onLongPress,
  disabled = false,
  selected = false,
  variant = "full",
}: PlanningProgressCardProps) {
  const barWidth = progress === null ? 0 : clampPct(progress)
  const tinted = Boolean(surfaceColor)
  const className = planningProgressClassName({
    variant,
    surfaceColor,
    selection,
    selected,
    disabled,
    interactive: Boolean(href || onPress),
  })
  const style =
    surfaceColor && variant !== "inline"
      ? { backgroundColor: surfaceColor }
      : undefined

  const selectionMark = selection ? (
    <PlanningProgressSelectionMark selected={selection.selected} />
  ) : null

  const body = (
    <>
      {variant === "full" ? decoration : null}
      {variant === "compact" ? (
        <PlanningProgressCompact
          title={title}
          description={description}
          Icon={Icon}
          leading={leading}
          tone={tone}
          accentColor={accentColor}
          tinted={tinted}
          badge={badge}
          currentHint={currentHint}
          currentLabel={currentLabel}
          targetHint={targetHint}
          targetLabel={targetLabel}
          caption={caption}
          decoration={decoration}
          barWidth={barWidth}
          selectionMark={selectionMark}
        />
      ) : null}
      {variant === "inline" ? (
        <PlanningProgressInline
          title={title}
          Icon={Icon}
          leading={leading}
          badge={badge}
          selectionMark={selectionMark}
        />
      ) : null}
      {variant === "full" ? (
        <span className="relative z-10 flex flex-col gap-3">
          <PlanningProgressHeadline
            title={title}
            description={description}
            Icon={Icon}
            leading={leading}
            tone={tone}
            accentColor={accentColor}
            tinted={tinted}
            badge={badge}
            progress={progress}
            progressHint={progressHint}
            selection={selection}
          />
          <PlanningProgressFigures
            currentHint={currentHint}
            currentLabel={currentLabel}
            targetHint={targetHint}
            targetLabel={targetLabel}
            caption={caption}
            barWidth={barWidth}
            tone={tone}
            accentColor={accentColor}
            tinted={tinted}
          />
        </span>
      ) : null}
    </>
  )

  return (
    <PlanningProgressFrame
      className={className}
      style={style}
      href={href}
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
    >
      {body}
    </PlanningProgressFrame>
  )
}
