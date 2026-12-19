import { useMemo } from "react"

import {
  WheelColumn,
  WheelPicker,
  WheelPickerWrapper,
} from "@/src/shared/components/forms/wheel-picker"
import { formatMonthNameList } from "@/src/shared/lib/format/date-format"

import {
  buildYearOptions,
  daysInMonth,
  makeDate,
  rangeNumbers,
} from "./lib/month-picker-dates"
import type { MonthPickerLabels } from "./month-picker.types"

type WheelRanges = {
  monthLo: number
  monthHi: number
  dayLo: number
  dayHi: number
}

function resolveWheelRanges({
  draft,
  min,
  max,
}: {
  draft: Date
  min?: Date
  max?: Date
}): WheelRanges {
  const year = draft.getFullYear()
  const month = draft.getMonth()
  let monthLo = 0
  let monthHi = 11
  let dayLo = 1
  let dayHi = daysInMonth(year, month)

  if (min && year === min.getFullYear()) {
    monthLo = min.getMonth()
    if (month === min.getMonth()) {
      dayLo = min.getDate()
    }
  }
  if (max && year === max.getFullYear()) {
    monthHi = max.getMonth()
    if (month === max.getMonth()) {
      dayHi = max.getDate()
    }
  }

  return { monthLo, monthHi, dayLo, dayHi }
}

type MonthPickerWheelColumnsProps = {
  draft: Date
  min?: Date
  max?: Date
  locale: string
  labels: MonthPickerLabels
  onDraftChange: (date: Date) => void
}

export function MonthPickerWheelColumns({
  draft,
  min,
  max,
  locale,
  labels,
  onDraftChange,
}: MonthPickerWheelColumnsProps) {
  const draftYear = draft.getFullYear()
  const draftMonth = draft.getMonth()
  const draftDay = draft.getDate()
  const minYear = min?.getFullYear()
  const maxYear = max?.getFullYear()
  const ranges = resolveWheelRanges({ draft, min, max })
  const monthNames = useMemo(() => formatMonthNameList(locale), [locale])

  const dayOptions = useMemo(
    () =>
      rangeNumbers(ranges.dayLo, ranges.dayHi).map((day) => ({
        value: String(day),
        label: String(day),
      })),
    [ranges.dayHi, ranges.dayLo]
  )

  const monthOptions = useMemo(
    () =>
      rangeNumbers(ranges.monthLo, ranges.monthHi).map((month) => ({
        value: String(month),
        label: monthNames[month],
      })),
    [monthNames, ranges.monthHi, ranges.monthLo]
  )

  const yearOptions = useMemo(
    () =>
      buildYearOptions({
        valueYear: draftYear,
        minYear,
        maxYear,
      }).map((year) => ({
        value: String(year),
        label: String(year),
      })),
    [draftYear, maxYear, minYear]
  )

  function commitDate(parts: { day?: number; month?: number; year?: number }) {
    onDraftChange(
      makeDate({
        year: parts.year ?? draftYear,
        month: parts.month ?? draftMonth,
        day: parts.day ?? draftDay,
        min,
        max,
      })
    )
  }

  return (
    <WheelPickerWrapper className="flex w-full flex-wrap items-center justify-center gap-2 sm:flex-nowrap">
      <WheelColumn label={labels.day}>
        <WheelPicker
          value={String(draftDay)}
          onValueChange={(value: string) => {
            commitDate({ day: Number(value) })
          }}
          options={dayOptions}
          visibleCount={20}
        />
      </WheelColumn>
      <WheelColumn label={labels.month}>
        <WheelPicker
          value={String(draftMonth)}
          onValueChange={(value: string) => {
            commitDate({ month: Number(value) })
          }}
          options={monthOptions}
          visibleCount={20}
        />
      </WheelColumn>
      <WheelColumn label={labels.year}>
        <WheelPicker
          value={String(draftYear)}
          onValueChange={(value: string) => {
            commitDate({ year: Number(value) })
          }}
          options={yearOptions}
          visibleCount={20}
        />
      </WheelColumn>
    </WheelPickerWrapper>
  )
}
