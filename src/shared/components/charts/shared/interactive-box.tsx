"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react"
import { createPortal } from "react-dom"

import { cn } from "@/src/shared/lib/utils"

import {
  CHART_ITEM_CURSOR_CLASS,
  CHART_ITEM_OUTLINE_CLASS,
  CHART_TOOLTIP_OFFSET_PX,
  tooltipPlacement,
  type ChartPointer,
  type ChartTooltipContent,
} from "./interaction"

/** Items with this attribute answer the pointer and the keyboard. */
const CHART_ITEM_ATTRIBUTE = "data-chart-item"

type ChartHoverHandlers = {
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void
  onPointerOver: (event: ReactPointerEvent<HTMLDivElement>) => void
  onPointerLeave: () => void
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void
  onFocus: (event: ReactFocusEvent<HTMLDivElement>) => void
  onBlur: (event: ReactFocusEvent<HTMLDivElement>) => void
}

export type ChartHoverController = {
  boxRef: RefObject<HTMLDivElement | null>
  pointer: ChartPointer | null
  handlers: ChartHoverHandlers
}

export type ChartHover = {
  active: number | null
  content: ChartTooltipContent | null
  controller: ChartHoverController
}

type ChartHoverOptions = {
  contentAt: (itemId: number) => ChartTooltipContent | null
}

function readItemId(target: EventTarget | null): number | null {
  if (!(target instanceof Element)) {
    return null
  }
  const item = target.closest(`[${CHART_ITEM_ATTRIBUTE}]`)
  const raw = item?.getAttribute(CHART_ITEM_ATTRIBUTE)
  if (raw === null || raw === undefined) {
    return null
  }
  const itemId = Number(raw)
  return Number.isFinite(itemId) ? itemId : null
}

function pointerInside(
  box: HTMLElement | null,
  event: { clientX: number; clientY: number }
): ChartPointer | null {
  if (!box) {
    return null
  }
  const rect = box.getBoundingClientRect()
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
    left: rect.left,
    top: rect.top,
    width: rect.width,
  }
}

function pointerOnElement(
  box: HTMLElement | null,
  element: Element
): ChartPointer | null {
  if (!box) {
    return null
  }
  const boxRect = box.getBoundingClientRect()
  const rect = element.getBoundingClientRect()
  return {
    x: rect.left + rect.width / 2 - boxRect.left,
    y: rect.top - boxRect.top,
    left: boxRect.left,
    top: boxRect.top,
    width: boxRect.width,
  }
}

function useClearWhenPinnedOutside({
  boxRef,
  pinnedRef,
  clear,
}: {
  boxRef: RefObject<HTMLDivElement | null>
  pinnedRef: RefObject<boolean>
  clear: () => void
}) {
  useEffect(() => {
    const handleOutside = (event: PointerEvent) => {
      if (!pinnedRef.current) {
        return
      }
      if (boxRef.current?.contains(event.target as Node)) {
        return
      }
      pinnedRef.current = false
      clear()
    }

    document.addEventListener("pointerdown", handleOutside)
    return () => document.removeEventListener("pointerdown", handleOutside)
  }, [boxRef, pinnedRef, clear])
}

/**
 * Pointer and keyboard state for one chart. The pointer picks the item under
 * the cursor; a click pins the tooltip until the next click outside.
 */
export function useChartHover({ contentAt }: ChartHoverOptions): ChartHover {
  const boxRef = useRef<HTMLDivElement>(null)
  const pinnedRef = useRef(false)
  const pointerDownItemRef = useRef<number | null>(null)
  const [active, setActive] = useState<number | null>(null)
  const [pointer, setPointer] = useState<ChartPointer | null>(null)

  const clear = useCallback(() => {
    setActive(null)
  }, [])

  useClearWhenPinnedOutside({ boxRef, pinnedRef, clear })

  const activateItem = (
    itemId: number,
    nextPointer: ChartPointer | null
  ): boolean => {
    if (!contentAt(itemId)) {
      clear()
      return false
    }
    setActive(itemId)
    if (nextPointer) {
      setPointer(nextPointer)
    }
    return true
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pinnedRef.current) {
      return
    }
    const next = pointerInside(boxRef.current, event)
    if (next) {
      setPointer(next)
    }
  }

  const handlePointerOver = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pinnedRef.current) {
      return
    }
    const itemId = readItemId(event.target)
    if (itemId === null) {
      clear()
      return
    }
    activateItem(itemId, pointerInside(boxRef.current, event))
  }

  const handlePointerLeave = () => {
    if (pinnedRef.current) {
      return
    }
    clear()
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const itemId = readItemId(event.target)
    if (itemId === null) {
      pointerDownItemRef.current = null
      pinnedRef.current = false
      clear()
      return
    }
    const shown = activateItem(itemId, pointerInside(boxRef.current, event))
    // The focus that follows a tap must keep the pointer position of the tap.
    pointerDownItemRef.current = shown ? itemId : null
    pinnedRef.current = shown
  }

  const handleFocus = (event: ReactFocusEvent<HTMLDivElement>) => {
    const itemId = readItemId(event.target)
    if (itemId === null) {
      return
    }
    const fromPointer = pointerDownItemRef.current === itemId
    pointerDownItemRef.current = null
    activateItem(
      itemId,
      fromPointer
        ? null
        : pointerOnElement(boxRef.current, event.target as Element)
    )
  }

  const handleBlur = (event: ReactFocusEvent<HTMLDivElement>) => {
    if (pinnedRef.current) {
      return
    }
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return
    }
    clear()
  }

  return {
    active,
    // Resolved on every render so a data update refreshes an open tooltip.
    content: active === null ? null : contentAt(active),
    controller: {
      boxRef,
      pointer,
      handlers: {
        onPointerMove: handlePointerMove,
        onPointerOver: handlePointerOver,
        onPointerLeave: handlePointerLeave,
        onPointerDown: handlePointerDown,
        onFocus: handleFocus,
        onBlur: handleBlur,
      },
    },
  }
}

type ChartTooltipLayerProps = {
  content: ChartTooltipContent
  pointer: ChartPointer
}

function ChartTooltipLayer({
  content,
  pointer,
}: ChartTooltipLayerProps): ReactElement {
  const placement = tooltipPlacement(pointer)

  return createPortal(
    <div
      aria-hidden="true"
      className="pointer-events-none fixed z-50 max-w-64 rounded-lg border border-border bg-popover px-2.5 py-1.5 text-popover-foreground shadow-md"
      style={{
        left: pointer.left + placement.left,
        top: pointer.top + placement.top,
        transform: `translate(${placement.offsetX}, ${CHART_TOOLTIP_OFFSET_PX}px)`,
      }}
    >
      <span className="flex items-center gap-2 text-xs font-medium whitespace-nowrap">
        {content.color ? (
          <span
            className="size-2 shrink-0 rounded-[3px]"
            style={{ backgroundColor: content.color }}
          />
        ) : null}
        {content.title}
        {content.value ? (
          <span className="font-semibold tabular-nums">{content.value}</span>
        ) : null}
      </span>
      {content.rows?.map((row) => (
        <span
          key={row.label}
          className="mt-1 flex items-center gap-2 text-[11px] whitespace-nowrap"
        >
          <span
            className="size-2 shrink-0 rounded-[3px]"
            style={{ backgroundColor: row.color }}
          />
          <span className="flex-1 opacity-80">{row.label}</span>
          <span className="font-semibold tabular-nums">{row.value}</span>
        </span>
      ))}
    </div>,
    document.body
  )
}

type ChartHoverBoxProps = {
  hover: ChartHover
  className?: string
  children: ReactNode
}

/** Positioning box: it owns the pointer handlers and the floating tooltip. */
export function ChartHoverBox({
  hover,
  className,
  children,
}: ChartHoverBoxProps): ReactElement {
  const { boxRef, handlers, pointer } = hover.controller

  return (
    <div
      ref={boxRef}
      className={cn(
        "relative min-w-0",
        CHART_ITEM_CURSOR_CLASS,
        CHART_ITEM_OUTLINE_CLASS,
        className
      )}
      {...handlers}
    >
      {children}
      {hover.content && pointer ? (
        <ChartTooltipLayer content={hover.content} pointer={pointer} />
      ) : null}
    </div>
  )
}
