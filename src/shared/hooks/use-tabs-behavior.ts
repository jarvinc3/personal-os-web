"use client"

import type { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { getTabSwipeDirection } from "@/src/shared/lib/interaction/tab-swipe"
import { readTabMemory, writeTabMemory } from "@/src/shared/lib/nav/tab-memory"
import { withTabQuery } from "@/src/shared/lib/nav/tab-query"

export const TAB_QUERY_KEY = "tab"

type TabsRootProps = TabsPrimitive.Root.Props

type TabsBehaviorOptions = Pick<
  TabsRootProps,
  | "defaultValue"
  | "onPointerCancel"
  | "onPointerDown"
  | "onPointerUp"
  | "onValueChange"
  | "orientation"
  | "value"
> & {
  persist?: boolean
  persistKey?: string
}

type SearchParams = ReturnType<typeof useSearchParams>
type Router = ReturnType<typeof useRouter>

type SwipeStart = {
  x: number
  y: number
  pointerId: number
}

type PersistTabInput = {
  pathname: string
  key: string
  value: string
  searchParams: SearchParams
  router: Router
}

type TabUrlStateInput = {
  defaultValue: TabsRootProps["defaultValue"]
  value: TabsRootProps["value"]
  persist: boolean
  persistKey: string
  urlValue: string | null
  onValueChange: TabsRootProps["onValueChange"]
}

type TabQueryWriteInput = {
  persist: boolean
  pathname: string
  persistKey: string
  value: TabsRootProps["value"]
  searchParams: SearchParams
  router: Router
}

type TabSwipeInput = Pick<
  TabsRootProps,
  "onPointerCancel" | "onPointerDown" | "onPointerUp" | "orientation"
>

/** La pestaña de la URL (o la recordada) manda hasta que el usuario cambia. */
function useTabUrlState({
  defaultValue,
  value,
  persist,
  persistKey,
  urlValue,
  onValueChange,
}: TabUrlStateInput): {
  defaultValue: TabsRootProps["defaultValue"]
  value: TabsRootProps["value"]
} {
  const pathname = usePathname()
  const [initialUrlValue] = useState(urlValue)
  const urlAppliedRef = useRef(false)
  const [urlApplied, setUrlApplied] = useState(false)
  const isControlled = value !== undefined
  const resolvedValue =
    !urlApplied && initialUrlValue != null ? initialUrlValue : value

  useLayoutEffect(() => {
    if (urlAppliedRef.current) {
      return
    }
    urlAppliedRef.current = true
    const remembered =
      initialUrlValue ??
      (persist ? readTabMemory({ pathname, persistKey }) : null)
    if (persist && remembered != null && remembered !== String(value ?? "")) {
      onValueChange?.(remembered, undefined as never)
    }
    setUrlApplied(true)
  }, [initialUrlValue, onValueChange, pathname, persist, persistKey, value])

  return {
    defaultValue: isControlled ? undefined : (initialUrlValue ?? defaultValue),
    value: isControlled ? resolvedValue : undefined,
  }
}

function persistTab({
  pathname,
  key,
  value,
  searchParams,
  router,
}: PersistTabInput): void {
  writeTabMemory({ pathname, persistKey: key, value })
  const nextUrl = withTabQuery(pathname, searchParams.toString(), key, value)
  if (!nextUrl) {
    return
  }
  router.replace(nextUrl, { scroll: false })
}

function useTabQuerySync({
  persist,
  pathname,
  persistKey,
  value,
  searchParams,
  router,
}: TabQueryWriteInput): void {
  const skipQueryWrite = useRef(true)

  useEffect(() => {
    if (!persist || value == null) {
      return
    }
    if (skipQueryWrite.current) {
      skipQueryWrite.current = false
      return
    }
    persistTab({
      pathname,
      key: persistKey,
      value: String(value),
      searchParams,
      router,
    })
  }, [pathname, persist, persistKey, router, searchParams, value])
}

function changeTabBy(root: HTMLElement, direction: -1 | 1): void {
  const tabs = [...root.querySelectorAll<HTMLElement>('[role="tab"]')]
  const index = tabs.findIndex(
    (tab) => tab.getAttribute("aria-selected") === "true"
  )
  const nextTab = tabs[index + direction]
  if (!nextTab || nextTab.getAttribute("aria-disabled") === "true") {
    return
  }
  nextTab.click()
}

/** Deslizamiento horizontal sobre el panel para cambiar de pestaña. */
function useTabSwipe({
  orientation,
  onPointerCancel,
  onPointerDown,
  onPointerUp,
}: TabSwipeInput): Pick<
  TabsRootProps,
  "onPointerCancel" | "onPointerDown" | "onPointerUp"
> {
  const swipeStartRef = useRef<SwipeStart | null>(null)

  function handlePointerDown(
    event: Parameters<NonNullable<TabsRootProps["onPointerDown"]>>[0]
  ): void {
    onPointerDown?.(event)
    if (orientation !== "horizontal" || event.button !== 0) {
      return
    }
    const target = event.target
    if (!(target instanceof Element)) {
      return
    }
    if (target.closest('[data-slot="tabs-list"]')) {
      return
    }
    if (event.clientX < 24) {
      return
    }
    swipeStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId,
    }
  }

  function handlePointerUp(
    event: Parameters<NonNullable<TabsRootProps["onPointerUp"]>>[0]
  ): void {
    onPointerUp?.(event)
    const swipeStart = swipeStartRef.current
    swipeStartRef.current = null
    if (!swipeStart || swipeStart.pointerId !== event.pointerId) {
      return
    }
    const direction = getTabSwipeDirection({
      deltaX: event.clientX - swipeStart.x,
      deltaY: event.clientY - swipeStart.y,
    })
    if (direction == null) {
      return
    }
    changeTabBy(event.currentTarget, direction)
  }

  function handlePointerCancel(
    event: Parameters<NonNullable<TabsRootProps["onPointerCancel"]>>[0]
  ): void {
    onPointerCancel?.(event)
    swipeStartRef.current = null
  }

  return {
    onPointerDown: handlePointerDown,
    onPointerUp: handlePointerUp,
    onPointerCancel: handlePointerCancel,
  }
}

export function useTabsBehavior({
  defaultValue,
  onPointerCancel,
  onPointerDown,
  onPointerUp,
  onValueChange,
  orientation = "horizontal",
  persist = true,
  persistKey = TAB_QUERY_KEY,
  value,
}: TabsBehaviorOptions) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const urlValue = persist ? searchParams.get(persistKey) : null
  const urlState = useTabUrlState({
    defaultValue,
    value,
    persist,
    persistKey,
    urlValue,
    onValueChange,
  })
  const swipe = useTabSwipe({
    orientation,
    onPointerCancel,
    onPointerDown,
    onPointerUp,
  })

  useTabQuerySync({
    persist,
    pathname,
    persistKey,
    value,
    searchParams,
    router,
  })

  function handleValueChange(
    next: Parameters<NonNullable<TabsRootProps["onValueChange"]>>[0],
    details: Parameters<NonNullable<TabsRootProps["onValueChange"]>>[1]
  ): void {
    onValueChange?.(next, details)
    if (!persist || details.reason !== "none" || next == null) {
      return
    }
    persistTab({
      pathname,
      key: persistKey,
      value: String(next),
      searchParams,
      router,
    })
  }

  return {
    ...urlState,
    onValueChange: handleValueChange,
    ...swipe,
  }
}
