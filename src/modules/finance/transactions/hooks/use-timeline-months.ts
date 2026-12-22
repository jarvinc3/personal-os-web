"use client"

import { format } from "date-fns"
import { useCallback, useMemo, useRef, useState } from "react"
import type { RefObject } from "react"

import {
  dateInMonthKey,
  extendMonthRange,
  initialMonthRange,
  isMonthInRange,
  listYearMonths,
  monthKeyFromDate,
  monthStartFromKey,
  rangeForSelectedMonth,
  yearsTouched,
  type MonthKey,
  type YearMonth,
} from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"

export type TimelineScrollRequest = {
  id: number
  monthKey: MonthKey
  dateKey: string | null
  instant: boolean
}

type TimelineMonths = {
  range: { from: Date; to: Date }
  months: YearMonth[]
  years: number[]
  activeMonthKey: MonthKey
  currentMonthKey: MonthKey
  landingMonthKey: MonthKey
  pickerDate: Date
  scrollRequest: TimelineScrollRequest | null
  userTookOver: boolean
  userTookOverRef: RefObject<boolean>
  changePickerDate: (date: Date) => void
  selectMonth: (date: Date) => void
  goToCurrentMonth: () => void
  selectDate: (date: Date) => void
  clearScrollRequest: (id: number) => void
  followScrolledMonth: (key: MonthKey) => void
  markUserTookOver: () => void
}

function startOfToday(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export function useTimelineMonths(): TimelineMonths {
  const [now] = useState(() => new Date())
  const [range, setRange] = useState(() => initialMonthRange(now))
  const [pickerDate, setPickerDate] = useState(() => startOfToday(now))
  const [activeMonthKey, setActiveMonthKey] = useState<MonthKey>(() =>
    monthKeyFromDate(now)
  )
  const [userTookOver, setUserTookOver] = useState(false)
  const [scrollRequest, setScrollRequest] =
    useState<TimelineScrollRequest | null>(null)
  const userTookOverRef = useRef(false)
  const requestIdRef = useRef(0)

  const months = useMemo(
    () => listYearMonths(range.from, range.to),
    [range.from, range.to]
  )
  const years = useMemo(
    () => yearsTouched(range.from, range.to),
    [range.from, range.to]
  )

  const markUserTookOver = useCallback(() => {
    if (userTookOverRef.current) {
      return
    }
    userTookOverRef.current = true
    setUserTookOver(true)
  }, [])

  const commitSelection = useCallback(
    (date: Date, dateKey: string | null) => {
      markUserTookOver()
      const key = monthKeyFromDate(date)
      const wasInside = isMonthInRange(range, key)
      const nextRange = rangeForSelectedMonth({ range, key })
      setRange(nextRange)
      setActiveMonthKey(key)
      setPickerDate(date)
      requestIdRef.current += 1
      setScrollRequest({
        id: requestIdRef.current,
        monthKey: key,
        dateKey,
        instant: !wasInside || nextRange.from.getTime() < range.from.getTime(),
      })
    },
    [markUserTookOver, range]
  )

  const changePickerDate = useCallback((date: Date) => {
    setPickerDate(date)
  }, [])

  const selectMonth = useCallback(
    (date: Date) => {
      commitSelection(date, null)
    },
    [commitSelection]
  )

  const goToCurrentMonth = useCallback(() => {
    selectMonth(new Date())
  }, [selectMonth])

  const selectDate = useCallback(
    (date: Date) => {
      commitSelection(date, format(date, "yyyy-MM-dd"))
    },
    [commitSelection]
  )

  const clearScrollRequest = useCallback((id: number) => {
    setScrollRequest((current) => (current?.id === id ? null : current))
  }, [])

  const followScrolledMonth = useCallback((key: MonthKey) => {
    setActiveMonthKey((current) => (current === key ? current : key))
    setPickerDate((current) => {
      const next = dateInMonthKey(current, key)
      return next.getTime() === current.getTime() ? current : next
    })
    setRange((current) =>
      extendMonthRange({
        range: current,
        active: monthStartFromKey(key),
      })
    )
  }, [])

  return {
    range,
    months,
    years,
    activeMonthKey,
    currentMonthKey: monthKeyFromDate(new Date()),
    landingMonthKey: monthKeyFromDate(now),
    pickerDate,
    scrollRequest,
    userTookOver,
    userTookOverRef,
    changePickerDate,
    selectMonth,
    goToCurrentMonth,
    selectDate,
    clearScrollRequest,
    followScrolledMonth,
    markUserTookOver,
  }
}
