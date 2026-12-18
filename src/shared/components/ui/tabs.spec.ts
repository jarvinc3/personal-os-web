import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { Tabs } from "./tabs"

function renderTabs(
  props: Parameters<typeof Tabs>[0],
  panel = "Panel"
): string {
  return renderToStaticMarkup(
    createElement(Tabs, props, createElement("p", null, panel))
  )
}

describe("Tabs", () => {
  it("marca las pestañas horizontales con swipe para que las filas le cedan el gesto", () => {
    const html = renderTabs({
      value: "uno",
      onPointerDown: () => {},
      onPointerUp: () => {},
    })

    assert.match(html, /data-tab-swipe=""/)
  })

  it("no marca pestañas sin swipe ni las verticales", () => {
    const withoutSwipe = renderTabs({ value: "uno" })
    const vertical = renderTabs({
      value: "uno",
      orientation: "vertical",
      onPointerDown: () => {},
      onPointerUp: () => {},
    })

    assert.doesNotMatch(withoutSwipe, /data-tab-swipe/)
    assert.doesNotMatch(vertical, /data-tab-swipe/)
  })
})
