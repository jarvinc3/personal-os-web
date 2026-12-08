import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { WelcomePagination } from "@/src/modules/auth/components/welcome-pagination"

describe("WelcomePagination", () => {
  it("marca la tercera pantalla como la actual", () => {
    const html = renderToStaticMarkup(createElement(WelcomePagination))

    assert.equal(html.match(/rounded-full/g)?.length, 3)
    assert.match(html, /bg-foreground/)
  })
})
