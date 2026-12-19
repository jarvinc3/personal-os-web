"use client"

import { useLayoutEffect, useRef } from "react"
import type { RefObject } from "react"

import type { TimelineScrollRequest } from "@/src/modules/finance/transactions/hooks/use-timeline-months"
import {
  animateScrollSectionIntoView,
  getScrollParent,
  scrollSectionIntoView,
} from "@/src/modules/finance/shared/lib/ledger/timeline/timeline-scroll"

const PROGRAMMATIC_SCROLL_MS = 1600

/** Tiempo con el que se suelta la bandera tras un salto sin animación. */
const INSTANT_SCROLL_RELEASE_MS = 80

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

type MonthScroll = {
  timelineRef: RefObject<HTMLDivElement | null>
  timelineOffset: number
  scrollRequest: TimelineScrollRequest | null
  onScrollRequestDone: (id: number) => void
  isProgrammaticScrollRef: RefObject<boolean>
}

function findTimelineTarget(
  root: HTMLElement,
  request: TimelineScrollRequest
): HTMLElement | null {
  const month = root.querySelector<HTMLElement>(
    `[data-month-key="${request.monthKey}"]`
  )
  if (!request.dateKey) {
    return month
  }
  const day = root.querySelector<HTMLElement>(
    `[data-day-key="${request.dateKey}"]`
  )
  if (day) {
    return day
  }
  const weeks = root.querySelectorAll<HTMLElement>(
    "[data-week-start][data-week-end]"
  )
  for (const week of weeks) {
    const start = week.dataset.weekStart
    const end = week.dataset.weekEnd
    if (start && end && start <= request.dateKey && request.dateKey <= end) {
      return week
    }
  }
  return month
}

export function useMonthScroll({
  timelineRef,
  timelineOffset,
  scrollRequest,
  onScrollRequestDone,
  isProgrammaticScrollRef,
}: MonthScroll): void {
  const scrollGeneration = useRef(0)
  const processedRequestId = useRef<number | null>(null)

  useLayoutEffect(() => {
    const request = scrollRequest
    if (!request || processedRequestId.current === request.id) {
      return
    }
    if (timelineOffset === 0 || !timelineRef.current) {
      return
    }
    const section = findTimelineTarget(timelineRef.current, request)
    if (!section) {
      return
    }
    processedRequestId.current = request.id

    const generation = ++scrollGeneration.current
    let timer = 0
    let settled = false
    const parent = getScrollParent(section)
    isProgrammaticScrollRef.current = true

    const release = () => {
      if (scrollGeneration.current !== generation) {
        return
      }
      settled = true
      isProgrammaticScrollRef.current = false
      window.clearTimeout(timer)
      onScrollRequestDone(request.id)
    }

    let cancelAnimation = () => {}
    const stopForUser = () => {
      if (scrollGeneration.current !== generation) {
        return
      }
      scrollGeneration.current += 1
      settled = true
      cancelAnimation()
      isProgrammaticScrollRef.current = false
      window.clearTimeout(timer)
      onScrollRequestDone(request.id)
    }
    parent?.addEventListener("wheel", stopForUser, { passive: true })
    parent?.addEventListener("touchstart", stopForUser, { passive: true })

    if (request.instant || prefersReducedMotion()) {
      scrollSectionIntoView(section, timelineOffset, "auto")
      timer = window.setTimeout(release, INSTANT_SCROLL_RELEASE_MS)
    } else {
      cancelAnimation = animateScrollSectionIntoView(
        section,
        timelineOffset,
        release
      )
      timer = window.setTimeout(release, PROGRAMMATIC_SCROLL_MS)
    }

    return () => {
      cancelAnimation()
      window.clearTimeout(timer)
      parent?.removeEventListener("wheel", stopForUser)
      parent?.removeEventListener("touchstart", stopForUser)
      if (!settled) {
        processedRequestId.current = null
      }
      isProgrammaticScrollRef.current = false
    }
  }, [
    scrollRequest,
    timelineRef,
    timelineOffset,
    onScrollRequestDone,
    isProgrammaticScrollRef,
  ])
}
