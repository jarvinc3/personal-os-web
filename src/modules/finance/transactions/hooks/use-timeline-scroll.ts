"use client"

import { useCallback, useLayoutEffect, useRef, useState } from "react"
import type { RefObject } from "react"

import type {
  MonthKey,
  YearMonth,
} from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import { useActiveMonthTracking } from "@/src/modules/finance/transactions/hooks/use-active-month-tracking"
import { useLandingMonthPin } from "@/src/modules/finance/transactions/hooks/use-landing-month-pin"
import { useMonthScroll } from "@/src/modules/finance/transactions/hooks/use-month-scroll"

const STICKY_GAP = 8

type TimelineScroll = {
  timelineOffset: number
  scrollToMonth: (key: MonthKey) => void
}

type TimelineScrollInput = {
  chromeRef: RefObject<HTMLDivElement | null>
  timelineRef: RefObject<HTMLDivElement | null>
  months: readonly YearMonth[]
  activeMonthKey: MonthKey
  landingMonthKey: MonthKey
  userTookOver: boolean
  userTookOverRef: RefObject<boolean>
  selectMonth: (key: MonthKey) => void
  followScrolledMonth: (key: MonthKey) => void
  markUserTookOver: () => void
  timelineLength: number
  itemCount: number
}

function useChromeOffset(chromeRef: RefObject<HTMLDivElement | null>): number {
  const [stickyOffset, setStickyOffset] = useState(0)

  useLayoutEffect(() => {
    const chrome = chromeRef.current
    if (!chrome) {
      return
    }
    const update = () => setStickyOffset(chrome.offsetHeight)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(chrome)
    return () => observer.disconnect()
  }, [chromeRef])

  return stickyOffset
}

export function useTimelineScroll({
  chromeRef,
  timelineRef,
  months,
  activeMonthKey,
  landingMonthKey,
  userTookOver,
  userTookOverRef,
  selectMonth,
  followScrolledMonth,
  markUserTookOver,
  timelineLength,
  itemCount,
}: TimelineScrollInput): TimelineScroll {
  const isProgrammaticScroll = useRef(false)
  const programmaticTarget = useRef<MonthKey | null>(null)
  const stickyOffset = useChromeOffset(chromeRef)
  const timelineOffset = stickyOffset === 0 ? 0 : stickyOffset + STICKY_GAP

  const scrollToMonth = useCallback(
    (key: MonthKey) => {
      markUserTookOver()
      programmaticTarget.current = key
      selectMonth(key)
    },
    [markUserTookOver, selectMonth]
  )

  useLandingMonthPin({
    timelineRef,
    landingMonthKey,
    timelineOffset,
    timelineLength,
    itemCount,
    userTookOver,
    userTookOverRef,
  })

  useMonthScroll({
    activeMonthKey,
    months,
    timelineRef,
    timelineOffset,
    timelineLength,
    targetRef: programmaticTarget,
    isProgrammaticScrollRef: isProgrammaticScroll,
  })

  useActiveMonthTracking({
    timelineRef,
    timelineOffset,
    timelineLength,
    isProgrammaticScrollRef: isProgrammaticScroll,
    userTookOverRef,
    markUserTookOver,
    followScrolledMonth,
  })

  return { timelineOffset, scrollToMonth }
}
