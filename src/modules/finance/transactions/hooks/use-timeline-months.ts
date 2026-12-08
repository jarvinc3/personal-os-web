"use client"

import { useCallback, useMemo, useRef, useState } from "react"
import type { RefObject } from "react"

import {
  extendMonthRange,
  initialMonthRange,
  listYearMonths,
  monthKeyFromDate,
  parseMonthKey,
  yearsTouched,
  type MonthKey,
  type YearMonth,
} from "@/src/modules/finance/shared/lib/ledger/month-window"

type TimelineMonths = {
  range: { from: Date; to: Date }
  months: YearMonth[]
  years: number[]
  activeMonthKey: MonthKey
  currentMonthKey: MonthKey
  landingMonthKey: MonthKey
  userTookOver: boolean
  userTookOverRef: RefObject<boolean>
  selectMonth: (key: MonthKey) => void
  followScrolledMonth: (key: MonthKey) => void
  markUserTookOver: () => void
}

function rangeCoveringMonth(
  range: { from: Date; to: Date },
  key: MonthKey,
  now: Date
): { from: Date; to: Date } {
  const parsed = parseMonthKey(key)
  const active = new Date(parsed.year, parsed.month - 1, 1)
  const next = extendMonthRange({ range, active, now })
  if (
    next.from.getTime() === range.from.getTime() &&
    next.to.getTime() === range.to.getTime()
  ) {
    return range
  }
  return next
}

export function useTimelineMonths(): TimelineMonths {
  const [now] = useState(() => new Date())
  const [range, setRange] = useState(() => initialMonthRange(now))
  const [landingMonthKey] = useState(() => monthKeyFromDate(new Date()))
  const [activeMonthKey, setActiveMonthKey] =
    useState<MonthKey>(landingMonthKey)
  const [rangeMonthKey, setRangeMonthKey] = useState(activeMonthKey)
  const [userTookOver, setUserTookOver] = useState(false)
  const userTookOverRef = useRef(false)

  if (!userTookOver && activeMonthKey !== landingMonthKey) {
    setActiveMonthKey(landingMonthKey)
  }
  if (rangeMonthKey !== activeMonthKey) {
    setRangeMonthKey(activeMonthKey)
    setRange((current) => rangeCoveringMonth(current, activeMonthKey, now))
  }

  const months = useMemo(
    () => listYearMonths(range.from, range.to),
    [range.from, range.to]
  )
  const years = useMemo(
    () => yearsTouched(range.from, range.to),
    [range.from, range.to]
  )

  const selectMonth = useCallback(
    (key: MonthKey) => {
      setActiveMonthKey(key)
      setRange((current) => rangeCoveringMonth(current, key, now))
    },
    [now]
  )

  const followScrolledMonth = useCallback((key: MonthKey) => {
    setActiveMonthKey((current) => (current === key ? current : key))
  }, [])

  const markUserTookOver = useCallback(() => {
    if (userTookOverRef.current) {
      return
    }
    userTookOverRef.current = true
    setUserTookOver(true)
  }, [])

  return {
    range,
    months,
    years,
    activeMonthKey,
    currentMonthKey: monthKeyFromDate(new Date()),
    landingMonthKey,
    userTookOver,
    userTookOverRef,
    selectMonth,
    followScrolledMonth,
    markUserTookOver,
  }
}
