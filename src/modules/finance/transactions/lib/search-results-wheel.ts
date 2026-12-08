export function wheelDelta(event: WheelEvent, node: HTMLElement): number {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
    return event.deltaY * 16
  }
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
    return event.deltaY * node.clientHeight
  }
  return event.deltaY
}

export function containResultsWheel(event: WheelEvent): void {
  const node = event.currentTarget
  if (!(node instanceof HTMLElement)) {
    return
  }
  const max = node.scrollHeight - node.clientHeight
  if (max > 0) {
    node.scrollTop = Math.min(
      max,
      Math.max(0, node.scrollTop + wheelDelta(event, node))
    )
  }
  event.preventDefault()
  event.stopPropagation()
}
