import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/src/shared/components/ui/avatar"
import { Badge } from "@/src/shared/components/ui/badge"
import { cn } from "@/src/shared/lib/utils"

import type { DayItem, MonthPickerIndicator } from "./month-picker.types"

// Hasta 9 puntos apilados en cuadrícula de 3; más de 9: 8 puntos y un "+N".
const DOT_LIMIT = 9

function initials(label = ""): string {
  const words = label.split(" ").filter(Boolean).slice(0, 2)
  if (words.length === 0) {
    return "?"
  }
  return words.map((word) => word.charAt(0).toUpperCase()).join("")
}

function DayAvatar({ item }: { item: DayItem }) {
  return (
    <Avatar
      size="sm"
      title={item.label}
      className="size-4 ring-2 ring-background after:hidden"
    >
      {item.imageUrl ? (
        <AvatarImage src={item.imageUrl} alt={item.label ?? ""} />
      ) : null}
      <AvatarFallback
        className="bg-muted-foreground text-[7px] leading-none font-semibold text-background"
        style={item.color ? { backgroundColor: item.color } : undefined}
      >
        {initials(item.label)}
      </AvatarFallback>
    </Avatar>
  )
}

type MonthPickerDayIndicatorProps = {
  items: readonly DayItem[]
  mode: MonthPickerIndicator
}

/** Marcas del día: puntos de color o avatares con contador. */
export function MonthPickerDayIndicator({
  items,
  mode,
}: MonthPickerDayIndicatorProps) {
  if (items.length === 0) {
    return null
  }

  if (mode === "dots") {
    const hasOverflow = items.length > DOT_LIMIT
    const shown = hasOverflow ? items.slice(0, DOT_LIMIT - 1) : items
    const remaining = items.length - shown.length

    return (
      <span className="flex max-w-[18px] flex-wrap content-center items-center justify-center gap-0.5">
        {shown.map((item) => (
          <span
            key={item.id}
            className="size-1 rounded-full"
            style={{ backgroundColor: item.color ?? "currentColor" }}
          />
        ))}
        {hasOverflow ? (
          <span className="text-[8px] leading-none font-semibold text-muted-foreground">
            +{remaining}
          </span>
        ) : null}
      </span>
    )
  }

  if (items.length === 1) {
    return <DayAvatar item={items[0]!} />
  }

  if (items.length === 2) {
    return (
      <span className="relative block h-6 w-6">
        <span className="absolute top-0 left-0">
          <DayAvatar item={items[0]!} />
        </span>
        <span className="absolute right-0 bottom-0">
          <DayAvatar item={items[1]!} />
        </span>
      </span>
    )
  }

  return (
    <span className="relative block h-6 w-6">
      <span className="absolute top-1 left-0">
        <DayAvatar item={items[0]!} />
      </span>
      <Badge
        variant="secondary"
        className={cn(
          "absolute -top-0.5 -right-1.5 h-4 min-w-4 justify-center rounded-full",
          "bg-foreground px-1 text-[9px] leading-none text-background ring-2 ring-background"
        )}
      >
        +{items.length - 1}
      </Badge>
    </span>
  )
}
