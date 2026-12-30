"use client"

import Link from "next/link"
import { ChevronRightIcon } from "lucide-react"
import type { CSSProperties, ReactNode } from "react"

import { PlanningProgressSelectionMark } from "@/src/modules/finance/shared/components/planning-progress/planning-progress-selection-mark"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"

type MovementRowProps = {
  title: ReactNode
  description?: ReactNode
  leading: ReactNode
  value: ReactNode
  /** Color de la categoría: tiñe el fondo de la fila. */
  accentColor?: string
  /** `neutral` da a la fila sin acento un fondo que contrasta con la página. */
  fallbackSurface?: "none" | "neutral"
  className?: string
  trailing?: ReactNode
  showChevron?: boolean
  isLast?: boolean
  href?: string
  onPress?: () => void
  /** Presente mientras la lista elige movimientos; agrega la marca redonda. */
  selection?: { selected: boolean }
}

const MEDIA_CLASS =
  "h-10 w-max min-w-10 rounded-full group-has-data-[slot=item-description]/item:translate-y-0 group-has-data-[slot=item-description]/item:self-center"

const NEUTRAL_SURFACE = "color-mix(in srgb, var(--foreground) 12%, var(--card))"

function movementRowStyle(
  accentColor: string | undefined,
  fallbackSurface: MovementRowProps["fallbackSurface"]
): CSSProperties | undefined {
  if (accentColor) {
    return {
      backgroundColor: `color-mix(in srgb, ${accentColor} 32%, var(--card))`,
    }
  }
  return fallbackSurface === "neutral"
    ? { backgroundColor: NEUTRAL_SURFACE }
    : undefined
}

/** Fila canónica de un movimiento; recibe el modelo ya calculado. */
export function MovementRow({
  title,
  description,
  leading,
  value,
  accentColor,
  fallbackSurface,
  className,
  trailing,
  showChevron,
  isLast = true,
  href,
  onPress,
  selection,
}: MovementRowProps) {
  const interactive = Boolean(onPress || href)
  const chevronVisible = showChevron ?? Boolean(onPress)
  return (
    <Item
      variant={interactive ? "default" : "plain"}
      className={cn(
        className,
        "gap-2",
        !interactive && !isLast && "border-b border-border/60"
      )}
      style={movementRowStyle(accentColor, fallbackSurface)}
      render={
        onPress ? (
          <button
            type="button"
            aria-pressed={selection ? selection.selected : undefined}
            onClick={onPress}
          />
        ) : href ? (
          <Link href={href} />
        ) : undefined
      }
    >
      {selection ? (
        <ItemMedia className={MEDIA_CLASS}>
          <PlanningProgressSelectionMark selected={selection.selected} />
        </ItemMedia>
      ) : leading ? (
        <ItemMedia className={MEDIA_CLASS}>{leading}</ItemMedia>
      ) : null}
      <ItemContent>
        <ItemTitle>{title}</ItemTitle>
        {description ? (
          <ItemDescription className="truncate text-xs">
            {description}
          </ItemDescription>
        ) : null}
      </ItemContent>
      {value || trailing || chevronVisible || href ? (
        <ItemActions>
          {value}
          {trailing}
          {chevronVisible ? (
            <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
          ) : null}
          {href ? <LinkPendingOverlay /> : null}
        </ItemActions>
      ) : null}
    </Item>
  )
}
