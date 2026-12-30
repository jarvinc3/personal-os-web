import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { TAB_SWIPE_ATTRIBUTE } from "@/src/shared/lib/interaction/tab-swipe"
import { Tabs, TabsList, TabsTrigger } from "./tabs"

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

    assert.match(html, new RegExp(`${TAB_SWIPE_ATTRIBUTE}=""`))
  })

  it("no marca pestañas sin swipe ni las verticales", () => {
    const withoutSwipe = renderTabs({ value: "uno" })
    const vertical = renderTabs({
      value: "uno",
      orientation: "vertical",
      onPointerDown: () => {},
      onPointerUp: () => {},
    })

    assert.doesNotMatch(withoutSwipe, new RegExp(TAB_SWIPE_ATTRIBUTE))
    assert.doesNotMatch(vertical, new RegExp(TAB_SWIPE_ATTRIBUTE))
  })

  it("pinta el indicador deslizante en la variante por defecto", () => {
    const html = renderToStaticMarkup(
      createElement(
        Tabs,
        { value: "uno" },
        createElement(
          TabsList,
          null,
          createElement(TabsTrigger, { value: "uno" }, "Uno"),
          createElement(TabsTrigger, { value: "dos" }, "Dos")
        )
      )
    )

    assert.match(html, /data-slot="tabs-indicator"/)
  })

  it("omite el indicador en la variante line", () => {
    const html = renderToStaticMarkup(
      createElement(
        Tabs,
        { value: "uno" },
        createElement(
          TabsList,
          { variant: "line" },
          createElement(TabsTrigger, { value: "uno" }, "Uno")
        )
      )
    )

    assert.doesNotMatch(html, /data-slot="tabs-indicator"/)
  })
})
