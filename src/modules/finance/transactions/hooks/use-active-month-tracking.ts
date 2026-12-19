"use client"

import { useEffect, useRef } from "react"
import type { RefObject } from "react"

import type { MonthKey } from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import {
  findActiveMonthKey,
  getScrollParent,
  shouldFollowScroll,
} from "@/src/modules/finance/shared/lib/ledger/timeline/timeline-scroll"

type ActiveMonthTracking = {
  timelineRef: RefObject<HTMLDivElement | null>
  timelineOffset: number
  timelineLength: number
  activeMonthKey: MonthKey
  isProgrammaticScrollRef: RefObject<boolean>
  userTookOverRef: RefObject<boolean>
  markUserTookOver: () => void
  followScrolledMonth: (key: MonthKey) => void
}

export function useActiveMonthTracking({
  timelineRef,
  timelineOffset,
  timelineLength,
  activeMonthKey,
  isProgrammaticScrollRef,
  userTookOverRef,
  markUserTookOver,
  followScrolledMonth,
}: ActiveMonthTracking): void {
  const lastReportedKey = useRef(activeMonthKey)

  useEffect(() => {
    lastReportedKey.current = activeMonthKey
  }, [activeMonthKey])

  useEffect(() => {
    const rootNode = timelineRef.current
    if (!rootNode) {
      return
    }
    const scrollRoot = getScrollParent(rootNode)
    if (!scrollRoot) {
      return
    }

    let ticking = false
    function updateActiveMonth() {
      ticking = false
      if (
        !shouldFollowScroll({
          isProgrammatic: isProgrammaticScrollRef.current,
          userTookOver: userTookOverRef.current,
        })
      ) {
        return
      }
      const node = timelineRef.current
      if (!node) {
        return
      }
      const parent = getScrollParent(node)
      if (!parent) {
        return
      }
      const parentTop =
        parent === document.documentElement || parent === document.body
          ? 0
          : parent.getBoundingClientRect().top
      const sections = [
        ...node.querySelectorAll<HTMLElement>("[data-month-key]"),
      ]
        .map((section) => ({
          key: section.getAttribute("data-month-key") ?? "",
          top: section.getBoundingClientRect().top - parentTop,
        }))
        .filter((section) => section.key)
      const nextKey = findActiveMonthKey(sections, timelineOffset)
      if (nextKey && nextKey !== lastReportedKey.current) {
        lastReportedKey.current = nextKey
        followScrolledMonth(nextKey)
      }
    }

    function onScroll() {
      if (ticking) {
        return
      }
      ticking = true
      requestAnimationFrame(updateActiveMonth)
    }

    scrollRoot.addEventListener("wheel", markUserTookOver, { passive: true })
    scrollRoot.addEventListener("touchstart", markUserTookOver, {
      passive: true,
    })
    scrollRoot.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      scrollRoot.removeEventListener("wheel", markUserTookOver)
      scrollRoot.removeEventListener("touchstart", markUserTookOver)
      scrollRoot.removeEventListener("scroll", onScroll)
    }
  }, [
    followScrolledMonth,
    isProgrammaticScrollRef,
    markUserTookOver,
    timelineLength,
    timelineOffset,
    timelineRef,
    userTookOverRef,
  ])
}
