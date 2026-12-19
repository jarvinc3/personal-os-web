import type { ReactNode } from "react"

import { formatDayMonthYear } from "@/src/shared/lib/format/date-format"
import { cn } from "@/src/shared/lib/utils"

import { clampDate, startOfDay } from "./lib/month-picker-dates"
import { MonthPickerDayIndicator } from "./month-picker-day-indicator"
import type {
  DayItem,
  MonthPickerDayStyle,
  MonthPickerIndicator,
} from "./month-picker.types"

const CELL_CLASS_NAMES: Record<MonthPickerDayStyle, string> = {
  filled: "border border-border bg-muted text-foreground hover:bg-muted/70",
  outline: "border border-border bg-transparent text-foreground hover:bg-muted",
  ghost:
    "border border-transparent bg-transparent text-foreground hover:bg-muted",
}

const SELECTED_CLASS_NAMES: Record<MonthPickerDayStyle, string> = {
  filled:
    "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
  outline:
    "border-2 border-primary bg-transparent font-semibold text-foreground hover:bg-primary/10",
  ghost:
    "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
}

type DayState = {
  selected: boolean
  isToday: boolean
  outOfRange: boolean
  disabled: boolean
}

function resolveDayState({
  day,
  isOutside,
  selectedDayTime,
  todayTime,
  min,
  max,
}: {
  day: Date
  isOutside: boolean
  selectedDayTime: number
  todayTime: number
  min?: Date
  max?: Date
}): DayState {
  const dayTime = startOfDay(day).getTime()
  const outOfRange = dayTime !== clampDate(day, min, max).getTime()
  const isInsideSelectedDay = !isOutside && dayTime === selectedDayTime
  const isInsideToday = !isOutside && dayTime === todayTime
  return {
    selected: isInsideSelectedDay,
    isToday: isInsideToday,
    outOfRange,
    disabled: isOutside || outOfRange,
  }
}

function toneClassFor({
  dayStyle,
  isOutside,
  selected,
}: {
  dayStyle: MonthPickerDayStyle
  isOutside: boolean
  selected: boolean
}): string {
  if (isOutside) {
    return "border-0 bg-muted/40 text-muted-foreground/60"
  }
  if (selected) {
    return SELECTED_CLASS_NAMES[dayStyle]
  }
  return CELL_CLASS_NAMES[dayStyle]
}

function todayClassFor({
  isToday,
  selected,
}: {
  isToday: boolean
  selected: boolean
}): string {
  if (!isToday) {
    return ""
  }
  if (selected) {
    return "ring-2 ring-ring ring-inset"
  }
  return "ring-2 ring-primary ring-inset"
}

type MonthPickerDayCellProps = {
  day: Date
  isOutside?: boolean
  selectedDayTime: number
  todayTime: number
  min?: Date
  max?: Date
  dayStyle: MonthPickerDayStyle
  indicator: MonthPickerIndicator
  locale: string
  getDayItems?: (date: Date) => readonly DayItem[]
  renderDayContent?: (date: Date) => ReactNode
  onSelect: (date: Date) => void
}

export function MonthPickerDayCell({
  day,
  isOutside = false,
  selectedDayTime,
  todayTime,
  min,
  max,
  dayStyle,
  indicator,
  locale,
  getDayItems,
  renderDayContent,
  onSelect,
}: MonthPickerDayCellProps) {
  const state = resolveDayState({
    day,
    isOutside,
    selectedDayTime,
    todayTime,
    min,
    max,
  })
  const items = isOutside || !getDayItems ? [] : getDayItems(day)

  return (
    <button
      type="button"
      aria-label={formatDayMonthYear(day, locale)}
      aria-pressed={isOutside ? undefined : state.selected}
      aria-current={state.isToday ? "date" : undefined}
      aria-hidden={isOutside || undefined}
      disabled={state.disabled}
      onClick={() => onSelect(clampDate(day, min, max))}
      className={cn(
        "flex h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl outline-none",
        "transition-[transform,background-color,border-color,color,box-shadow] duration-200 ease-out",
        "motion-reduce:transition-none motion-reduce:active:scale-100",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none",
        state.disabled ? "" : "active:scale-95",
        state.outOfRange && "opacity-30",
        toneClassFor({ dayStyle, isOutside, selected: state.selected }),
        todayClassFor({ isToday: state.isToday, selected: state.selected })
      )}
    >
      <span
        className={cn(
          "text-sm leading-none tabular-nums",
          state.isToday ? "font-bold" : "font-medium"
        )}
      >
        {day.getDate()}
      </span>
      {isOutside ? null : (
        <span className="flex h-6 items-center justify-center">
          {renderDayContent ? (
            renderDayContent(day)
          ) : (
            <MonthPickerDayIndicator items={items} mode={indicator} />
          )}
        </span>
      )}
    </button>
  )
}
