"use client"

import { BrandLogo } from "@/src/modules/finance/shared/components/brand-logo"
import type { SubscriptionCalendarWeek } from "@/src/modules/finance/subscriptions/lib/subscription-calendar"
import { cn } from "@/src/shared/lib/utils"

const WEEKDAY_INITIALS = ["L", "M", "X", "J", "V", "S", "D"] as const

type CalendarGridProps = {
  weeks: SubscriptionCalendarWeek[]
  windowDays: number
}

export function CalendarGrid({ weeks, windowDays }: CalendarGridProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card p-3">
      <div className="grid grid-cols-7 gap-1 pb-2">
        {WEEKDAY_INITIALS.map((initial) => (
          <span
            key={initial}
            className="text-center text-xs text-muted-foreground"
          >
            {initial}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-1">
        {weeks.map((week) => (
          <div key={week.id} className="grid grid-cols-7 gap-1">
            {week.days.map((day) => (
              <div
                key={day.date}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg text-xs",
                  day.isToday && "bg-primary/15",
                  !day.isToday && day.inWindow && "bg-warning/15"
                )}
              >
                {day.dayNumber === null ? null : (
                  <>
                    <span
                      className={cn(
                        "tabular-nums",
                        day.isToday && "font-semibold text-primary"
                      )}
                    >
                      {day.dayNumber}
                    </span>
                    <span className="flex gap-0.5">
                      {day.charges.slice(0, 2).map((charge) => (
                        <BrandLogo
                          key={charge.id}
                          name={charge.name}
                          logoUrl={charge.logoUrl}
                          size={14}
                        />
                      ))}
                    </span>
                  </>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-4 pt-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="size-3 rounded-full bg-primary" aria-hidden />
          Hoy
        </span>
        <span className="flex items-center gap-1">
          <span className="size-3 rounded-full bg-warning/40" aria-hidden />
          Ventana de aviso ({windowDays} días)
        </span>
      </div>
    </div>
  )
}
