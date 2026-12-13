import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { GuideMissingState } from "@/src/modules/help/components/guide-missing-state"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

describe("GuideMissingState", () => {
  it("la salida a la lista de guías es un enlace con pending, no un botón", () => {
    const markup = renderToStaticMarkup(createElement(GuideMissingState))

    assert.match(
      markup,
      new RegExp(`<a [^>]*href="${APP_ROUTES.app.helpGuides}"`)
    )
    assert.match(markup, /Ver todas las guías/)
    assert.doesNotMatch(markup, /<button/)
  })
})
