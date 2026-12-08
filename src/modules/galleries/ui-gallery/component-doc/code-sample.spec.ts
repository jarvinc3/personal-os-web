import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { CodeSample } from "@/src/modules/galleries/ui-gallery/component-doc/code-sample"

describe("CodeSample", () => {
  it("titula la muestra con lo que le pide la ficha", () => {
    const html = renderToStaticMarkup(
      createElement(CodeSample, {
        code: "<Button>Nuevo</Button>",
        title: "uso",
      })
    )

    assert.match(html, /uso/)
  })

  it("titula con tsx cuando la ficha no dice el lenguaje", () => {
    const html = renderToStaticMarkup(
      createElement(CodeSample, { code: "const a = 1" })
    )

    assert.match(html, /tsx/)
  })
})
