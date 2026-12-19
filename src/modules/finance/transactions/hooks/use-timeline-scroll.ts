"use client"

import { useCallback, useLayoutEffect, useRef, useState } from "react"
import type { RefObject } from "react"

import type { TimelineScrollRequest } from "@/src/modules/finance/transactions/hooks/use-timeline-months"
import { useActiveMonthTracking } from "@/src/modules/finance/transactions/hooks/use-active-month-tracking"
import { useLandingMonthPin } from "@/src/modules/finance/transactions/hooks/use-landing-month-pin"
import { useMonthScroll } from "@/src/modules/finance/transactions/hooks/use-month-scroll"
import {
  monthKey,
  type MonthKey,
  type YearMonth,
} from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import {
  getScrollParent,
  scrollTopPreservingAnchor,
} from "@/src/modules/finance/shared/lib/ledger/timeline/timeline-scroll"

const STICKY_GAP = 8

type TimelineScroll = {
  timelineOffset: number
}

type TimelineScrollInput = {
  chromeRef: RefObject<HTMLDivElement | null>
  timelineRef: RefObject<HTMLDivElement | null>
  months: readonly YearMonth[]
  activeMonthKey: MonthKey
  landingMonthKey: MonthKey
  userTookOver: boolean
  userTookOverRef: RefObject<boolean>
  followScrolledMonth: (key: MonthKey) => void
  markUserTookOver: () => void
  scrollRequest: TimelineScrollRequest | null
  onScrollRequestDone: (id: number) => void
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

export function usePrependScrollAnchor({
  timelineRef,
  months,
  activeMonthKey,
  followScrolledMonth,
}: {
  timelineRef: RefObject<HTMLDivElement | null>
  months: readonly YearMonth[]
  activeMonthKey: MonthKey
  followScrolledMonth: (key: MonthKey) => void
}): (key: MonthKey) => void {
  const scrollAnchor = useRef<{ key: MonthKey; top: number } | null>(null)
  const firstMonthKey = months[0]
    ? monthKey(months[0].year, months[0].month)
    : null
  const previousFirstMonthRef = useRef<MonthKey | null>(firstMonthKey)

  const followWithAnchor = useCallback(
    (key: MonthKey) => {
      const section = timelineRef.current?.querySelector<HTMLElement>(
        `[data-month-key="${key}"]`
      )
      scrollAnchor.current = section
        ? { key, top: section.getBoundingClientRect().top }
        : null
      followScrolledMonth(key)
    },
    [followScrolledMonth, timelineRef]
  )

  useLayoutEffect(() => {
    const anchor = scrollAnchor.current
    scrollAnchor.current = null
    const previousFirst = previousFirstMonthRef.current
    previousFirstMonthRef.current = firstMonthKey
    if (!anchor || anchor.key !== activeMonthKey) {
      return
    }
    if (!firstMonthKey || !previousFirst || firstMonthKey >= previousFirst) {
      return
    }
    const section = timelineRef.current?.querySelector<HTMLElement>(
      `[data-month-key="${anchor.key}"]`
    )
    if (!section) {
      return
    }
    const parent = getScrollParent(section)
    if (!parent) {
      return
    }
    const nextTop = section.getBoundingClientRect().top
    const nextScrollTop = scrollTopPreservingAnchor({
      scrollTop: parent.scrollTop,
      previousTop: anchor.top,
      nextTop,
    })
    if (nextScrollTop !== parent.scrollTop) {
      parent.scrollTo({ top: nextScrollTop, behavior: "auto" })
    }
  }, [activeMonthKey, firstMonthKey, timelineRef])

  return followWithAnchor
}

export function useTimelineScroll({
  chromeRef,
  timelineRef,
  months,
  activeMonthKey,
  landingMonthKey,
  userTookOver,
  userTookOverRef,
  followScrolledMonth,
  markUserTookOver,
  scrollRequest,
  onScrollRequestDone,
  timelineLength,
  itemCount,
}: TimelineScrollInput): TimelineScroll {
  const isProgrammaticScroll = useRef(false)
  const stickyOffset = useChromeOffset(chromeRef)
  const timelineOffset = stickyOffset === 0 ? 0 : stickyOffset + STICKY_GAP
  const followWithAnchor = usePrependScrollAnchor({
    timelineRef,
    months,
    activeMonthKey,
    followScrolledMonth,
  })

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
    timelineRef,
    timelineOffset,
    scrollRequest,
    onScrollRequestDone,
    isProgrammaticScrollRef: isProgrammaticScroll,
  })

  useActiveMonthTracking({
    timelineRef,
    timelineOffset,
    timelineLength,
    activeMonthKey,
    isProgrammaticScrollRef: isProgrammaticScroll,
    userTookOverRef,
    markUserTookOver,
    followScrolledMonth: followWithAnchor,
  })

  return { timelineOffset }
}
