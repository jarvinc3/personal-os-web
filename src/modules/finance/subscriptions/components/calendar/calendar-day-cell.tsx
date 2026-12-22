"use client"

import { parseISO } from "date-fns"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import {
  BrandLogoStack,
  type BrandLogoStackItem,
} from "@/src/modules/finance/shared/components/brand-logo-stack"
import type { SubscriptionCalendarDay } from "@/src/modules/finance/subscriptions/lib/subscription-calendar"
import { subscriptionDayLogos } from "@/src/modules/finance/subscriptions/lib/subscription-calendar"
import { Badge } from "@/src/shared/components/ui/badge"
import { formatDayMonthYear } from "@/src/shared/lib/format/date-format"
import { cn } from "@/src/shared/lib/utils"

type CalendarDayCellProps = {
  day: SubscriptionCalendarDay
  selected: boolean
  locale: string
  onSelect: () => void
}

function dayAriaLabel(day: SubscriptionCalendarDay, locale: string): string {
  const date = formatDayMonthYear(parseISO(day.date), locale)
  const count = day.charges.length
  if (count === 0) {
    return `${date}: sin cobros`
  }
  return `${date}: ${count} cobro${count === 1 ? "" : "s"}`
}

function cellStateClass(
  day: SubscriptionCalendarDay,
  selected: boolean
): string {
  if (selected) {
    return "border-primary bg-primary/10 ring-2 ring-primary"
  }
  if (day.isToday) {
    return "border-primary/60"
  }
  if (day.inWindow) {
    return "border-warning/50"
  }
  return "border-border/60"
}

export function CalendarDayCell({
  day,
  selected,
  locale,
  onSelect,
}: CalendarDayCellProps) {
  if (!day.inMonth) {
    return (
      <div
        aria-hidden
        className="relative aspect-square min-w-0 rounded-2xl bg-muted/20 p-1"
      >
        <span className="absolute right-1.5 bottom-1 text-[10px] leading-none text-muted-foreground/50 tabular-nums">
          {day.dayNumber}
        </span>
      </div>
    )
  }

  const logos = subscriptionDayLogos(day.charges)
  const isPair = logos.logos.length === 2
  const stackLogos: BrandLogoStackItem[] = isPair
    ? logos.logos.map((charge) => ({
        kind: "brand",
        name: charge.name,
        logoUrl: charge.logoUrl,
      }))
    : []

  return (
    <button
      type="button"
      aria-label={dayAriaLabel(day, locale)}
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "relative aspect-square min-w-0 rounded-2xl border bg-card p-1 text-left transition-colors outline-none",
        "hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring",
        cellStateClass(day, selected)
      )}
    >
      {logos.logos.length > 0 ? (
        <span
          className={cn(
            "flex h-full w-full items-center justify-center",
            isPair ? "pb-1" : "pb-2"
          )}
        >
          {isPair ? (
            <BrandLogoStack
              logos={stackLogos}
              size={16}
              sizeClassName="size-3 sm:size-5"
              ringClassName="ring-1 ring-background"
            />
          ) : (
            <BrandLogo
              name={logos.logos[0]!.name}
              logoUrl={logos.logos[0]!.logoUrl}
              sizeClassName="size-6 sm:size-9"
            />
          )}
        </span>
      ) : null}
      {logos.more > 0 ? (
        <Badge
          variant="secondary"
          className="absolute top-1 right-1 h-4 min-w-4 px-1 text-[10px] tabular-nums"
        >
          +{logos.more}
        </Badge>
      ) : null}
      <span
        className={cn(
          "absolute right-1.5 bottom-1 text-[10px] leading-none tabular-nums",
          selected || day.isToday
            ? "font-semibold text-foreground"
            : "text-muted-foreground"
        )}
      >
        {day.dayNumber}
      </span>
    </button>
  )
}
