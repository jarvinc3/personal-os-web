import type { ReactNode } from "react"

import { cn } from "@/src/shared/lib/utils"

import {
  startOfDay,
  startOfWeek,
  type MonthPickerGridRow,
} from "./lib/month-picker-dates"
import { useMonthPickerSwipe } from "./lib/use-month-picker-swipe"
import { monthPickerEnterAnimationClass } from "./lib/month-picker-motion"
import { MonthPickerDayCell } from "./month-picker-day-cell"
import type {
  DayItem,
  MonthPickerDayStyle,
  MonthPickerIndicator,
} from "./month-picker.types"
import { MonthPickerWeekdayHeader } from "./month-picker-weekday-header"

type MonthPickerCalendarProps = {
  variant: "week" | "month"
  value: Date
  min?: Date
  max?: Date
  weekStartsOn: number
  weekStart: Date
  weekDays: readonly Date[]
  monthRows: readonly MonthPickerGridRow[]
  locale: string
  dayStyle: MonthPickerDayStyle
  indicator: MonthPickerIndicator
  getDayItems?: (date: Date) => readonly DayItem[]
  renderDayContent?: (date: Date) => ReactNode
  navDirection: -1 | 0 | 1
  canSwipe: (direction: -1 | 1) => boolean
  onSwipe: (direction: -1 | 1) => void
  onSelect: (date: Date) => void
  ariaLabel: string
}

/** Cuadrícula de la semana o del mes, con swipe horizontal entre periodos. */
export function MonthPickerCalendar({
  variant,
  value,
  min,
  max,
  weekStartsOn,
  weekStart,
  weekDays,
  monthRows,
  locale,
  dayStyle,
  indicator,
  getDayItems,
  renderDayContent,
  navDirection,
  canSwipe,
  onSwipe,
  onSelect,
  ariaLabel,
}: MonthPickerCalendarProps) {
  const { bodyRef, swipeProps } = useMonthPickerSwipe({ canSwipe, onSwipe })
  const cellProps = {
    selectedDayTime: startOfDay(value).getTime(),
    todayTime: startOfDay(new Date()).getTime(),
    min,
    max,
    dayStyle,
    indicator,
    locale,
    getDayItems,
    renderDayContent,
    onSelect,
  }

  return (
    <div
      ref={bodyRef}
      role="group"
      aria-label={ariaLabel}
      {...swipeProps}
      className={cn(
        "flex touch-pan-y flex-col gap-1 transition-transform duration-200 ease-out",
        "motion-reduce:transition-none",
        monthPickerEnterAnimationClass(navDirection)
      )}
    >
      <MonthPickerWeekdayHeader locale={locale} weekStartsOn={weekStartsOn} />
      {variant === "week" ? (
        <div className="grid grid-cols-7 gap-1.5">
          {weekDays.map((day) => (
            <MonthPickerDayCell key={day.getTime()} day={day} {...cellProps} />
          ))}
        </div>
      ) : (
        monthRows.map((row) => {
          const firstCell = row[0]
          const rowKey = firstCell
            ? firstCell.date.getTime()
            : `row-${row.length}`
          const inSelectedWeek = row.some(
            (cell) =>
              startOfWeek(cell.date, weekStartsOn).getTime() ===
              weekStart.getTime()
          )
          return (
            <div
              key={rowKey}
              className={cn(
                "grid grid-cols-7 gap-1.5 rounded-xl p-0.5 transition-colors duration-200",
                "motion-reduce:transition-none",
                inSelectedWeek && "bg-muted/60"
              )}
            >
              {row.map((cell) => (
                <MonthPickerDayCell
                  key={cell.date.getTime()}
                  day={cell.date}
                  isOutside={cell.isOutside}
                  {...cellProps}
                />
              ))}
            </div>
          )
        })
      )}
    </div>
  )
}
