"use client"

import Link from "next/link"
import { ChevronRightIcon } from "lucide-react"
import type { ReactNode } from "react"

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
  accentColor?: string
  tintRow?: boolean
  className?: string
  trailing?: ReactNode
  showChevron?: boolean
  isLast?: boolean
  href?: string
  onPress?: () => void
  /** Presente mientras la lista elige movimientos; agrega la marca redonda. */
  selection?: { selected: boolean }
}

/** Fila canónica de un movimiento; recibe el modelo ya calculado. */
export function MovementRow({
  title,
  description,
  leading,
  value,
  accentColor,
  tintRow,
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
      style={
        tintRow && accentColor
          ? {
              backgroundColor: `color-mix(in srgb, ${accentColor} 32%, var(--card))`,
            }
          : undefined
      }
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
        <ItemMedia className="h-10 w-max min-w-10 rounded-full px-1">
          <PlanningProgressSelectionMark selected={selection.selected} />
        </ItemMedia>
      ) : leading ? (
        <ItemMedia className="h-10 w-max min-w-10 rounded-full px-1">
          {leading}
        </ItemMedia>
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
