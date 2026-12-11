import type { CSSProperties } from "react"

/** One line of a chart tooltip, with the color of the series it describes. */
export type ChartTooltipRow = {
  label: string
  value: string
  color: string
}

export type ChartTooltipContent = {
  title: string
  value?: string
  color?: string
  rows?: readonly ChartTooltipRow[]
}

/** Pointer position inside the chart box, in CSS pixels. */
export type ChartPointer = {
  x: number
  y: number
  /** Box offset in the viewport, used to place the tooltip layer. */
  left: number
  top: number
  width: number
}

export const CHART_TOOLTIP_OFFSET_PX = 14

export const CHART_HOVER_DIMMED_OPACITY = 0.4

// Item selectors must match the `data-chart-item` attribute that
// `interactive-box` reads; Tailwind needs each class written out in full.

/** Removes the browser focus ring from every interactive chart item. */
export const CHART_ITEM_OUTLINE_CLASS = "[&_[data-chart-item]]:outline-none"

/** Pointer cursor for the parts that accept a click or a tap. */
export const CHART_ITEM_CURSOR_CLASS = "[&_[data-chart-item]]:cursor-pointer"

/** Tailwind transition for the hover response; it turns off with reduced motion. */
export const CHART_HOVER_TRANSITION_CLASS =
  "transition-[opacity,transform,stroke-width,stroke-opacity,fill-opacity,r,y,height] duration-200 ease-out motion-reduce:transition-none"

export function tooltipFlips(
  pointerX: number,
  containerWidth: number
): boolean {
  return pointerX > containerWidth / 2
}

export type ChartTooltipPlacement = {
  left: number
  top: number
  offsetX: string
}

/** Places the tooltip 14 px away from the pointer and flips it past the middle. */
export function tooltipPlacement(pointer: ChartPointer): ChartTooltipPlacement {
  const offset = tooltipFlips(pointer.x, pointer.width)
    ? `calc(-100% - ${CHART_TOOLTIP_OFFSET_PX}px)`
    : `${CHART_TOOLTIP_OFFSET_PX}px`

  return { left: pointer.x, top: pointer.y, offsetX: offset }
}

export type ChartItemHover = {
  active: boolean
  dimmed: boolean
}

export function chartItemHover(
  activeId: number | null,
  itemId: number
): ChartItemHover {
  return {
    active: activeId === itemId,
    dimmed: activeId !== null && activeId !== itemId,
  }
}

export type ChartHoverStyleInput = {
  hover: ChartItemHover
  /** Scale of the active item; 1 leaves the size alone. */
  scale?: number
}

export function chartHoverStyle({
  hover,
  scale = 1,
}: ChartHoverStyleInput): CSSProperties {
  const scaled = scale !== 1

  return {
    opacity: hover.dimmed ? CHART_HOVER_DIMMED_OPACITY : 1,
    // Keep `scale(1)` on the way out so the transform can transition back
    // instead of snapping from `scale(n)` to `none`.
    transform: scaled ? `scale(${hover.active ? scale : 1})` : undefined,
    transformBox: scaled ? "fill-box" : undefined,
    transformOrigin: scaled ? "center" : undefined,
  }
}
