"use client"

import { useLayoutEffect, useRef } from "react"
import type { RefObject } from "react"

import type {
  MonthKey,
  YearMonth,
} from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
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
  activeMonthKey: MonthKey
  months: readonly YearMonth[]
  timelineRef: RefObject<HTMLDivElement | null>
  timelineOffset: number
  timelineLength: number
  targetRef: RefObject<MonthKey | null>
  isProgrammaticScrollRef: RefObject<boolean>
}

export function useMonthScroll({
  activeMonthKey,
  months,
  timelineRef,
  timelineOffset,
  timelineLength,
  targetRef,
  isProgrammaticScrollRef,
}: MonthScroll): void {
  const scrollGeneration = useRef(0)

  useLayoutEffect(() => {
    const targetKey = targetRef.current
    if (!targetKey || timelineOffset === 0 || !timelineRef.current) {
      return
    }
    const section = timelineRef.current.querySelector<HTMLElement>(
      `[data-month-key="${targetKey}"]`
    )
    if (!section) {
      return
    }

    const generation = ++scrollGeneration.current
    let timer = 0
    const parent = getScrollParent(section)
    isProgrammaticScrollRef.current = true

    const release = () => {
      if (scrollGeneration.current !== generation) {
        return
      }
      isProgrammaticScrollRef.current = false
      targetRef.current = null
      window.clearTimeout(timer)
    }

    let cancelAnimation = () => {}
    const stopForUser = () => {
      if (scrollGeneration.current !== generation) {
        return
      }
      scrollGeneration.current += 1
      cancelAnimation()
      targetRef.current = null
      isProgrammaticScrollRef.current = false
      window.clearTimeout(timer)
    }
    parent?.addEventListener("wheel", stopForUser, { passive: true })
    parent?.addEventListener("touchstart", stopForUser, { passive: true })

    if (prefersReducedMotion()) {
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
      if (scrollGeneration.current === generation) {
        scrollGeneration.current += 1
      }
      if (targetRef.current == null) {
        isProgrammaticScrollRef.current = false
      }
    }
  }, [
    activeMonthKey,
    months,
    timelineRef,
    timelineOffset,
    timelineLength,
    targetRef,
    isProgrammaticScrollRef,
    scrollGeneration,
  ])
}
