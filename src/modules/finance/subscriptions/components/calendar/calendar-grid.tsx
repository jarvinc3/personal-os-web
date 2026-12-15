"use client"

import { CalendarDayCell } from "@/src/modules/finance/subscriptions/components/calendar/calendar-day-cell"
import type { SubscriptionCalendarWeek } from "@/src/modules/finance/subscriptions/lib/subscription-calendar"
import { subscriptionWeekdayLabels } from "@/src/modules/finance/subscriptions/lib/subscription-calendar"
import type { WeekStartsOn } from "@/src/modules/settings/types/profile.types"

type CalendarGridProps = {
  weeks: readonly SubscriptionCalendarWeek[]
  weekStartsOn: WeekStartsOn
  selectedDate: string | null
  onSelectDay: (date: string) => void
  locale: string
}

export function CalendarGrid({
  weeks,
  weekStartsOn,
  selectedDate,
  onSelectDay,
  locale,
}: CalendarGridProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="grid grid-cols-7 gap-1.5">
        {subscriptionWeekdayLabels(weekStartsOn).map((label) => (
          <span
            key={label}
            className="rounded-full bg-muted px-1 py-1.5 text-center text-[10px] font-semibold tracking-wide text-muted-foreground uppercase"
          >
            {label}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-1.5">
        {weeks.map((week) => (
          <div key={week.id} className="grid grid-cols-7 gap-1.5">
            {week.days.map((day) => (
              <CalendarDayCell
                key={day.date}
                day={day}
                selected={selectedDate === day.date}
                locale={locale}
                onSelect={() => onSelectDay(day.date)}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
