"use client"

import { useLayoutEffect } from "react"
import type { RefObject } from "react"

import { todayDateInput } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import type { MonthKey } from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import {
  pickLandingDayKey,
  scrollSectionIntoView,
} from "@/src/modules/finance/shared/lib/ledger/timeline/timeline-scroll"

type LandingMonthPin = {
  timelineRef: RefObject<HTMLDivElement | null>
  landingMonthKey: MonthKey
  timelineOffset: number
  timelineLength: number
  itemCount: number
  userTookOver: boolean
  userTookOverRef: RefObject<boolean>
}

export function useLandingMonthPin({
  timelineRef,
  landingMonthKey,
  timelineOffset,
  timelineLength,
  itemCount,
  userTookOver,
  userTookOverRef,
}: LandingMonthPin): void {
  useLayoutEffect(() => {
    if (userTookOver) {
      return
    }
    const node = timelineRef.current
    if (!node || timelineOffset === 0) {
      return
    }

    const pin = () => {
      if (userTookOverRef.current) {
        return
      }
      const month = node.querySelector<HTMLElement>(
        `[data-month-key="${landingMonthKey}"]`
      )
      if (!month) {
        return
      }
      const dayKeys = [
        ...month.querySelectorAll<HTMLElement>("[data-day-key]"),
      ].flatMap((day) => {
        const key = day.getAttribute("data-day-key")
        return key ? [key] : []
      })
      const dayKey = pickLandingDayKey(dayKeys, todayDateInput())
      const section = dayKey
        ? (month.querySelector<HTMLElement>(`[data-day-key="${dayKey}"]`) ??
          month)
        : month
      scrollSectionIntoView(section, timelineOffset, "auto")
    }

    pin()
    const observer = new ResizeObserver(pin)
    observer.observe(node)
    return () => observer.disconnect()
  }, [
    landingMonthKey,
    timelineOffset,
    timelineLength,
    itemCount,
    userTookOver,
    timelineRef,
    userTookOverRef,
  ])
}
