import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { TagIcon } from "lucide-react"

import { IconBadge } from "./icon-badge.tsx"

describe("IconBadge", () => {
  it("pinta el icono con el tamaño pedido y el tono", () => {
    const markup = renderToStaticMarkup(
      createElement(IconBadge, { icon: TagIcon, size: 32, tone: "success" })
    )
    assert.match(markup, /lucide-tag/)
    assert.match(markup, /width:32px/)
    assert.match(markup, /bg-success\/15 text-success/)
  })

  it("prefiere el contenido que le pasan al icono", () => {
    const markup = renderToStaticMarkup(
      createElement(IconBadge, { icon: TagIcon, tone: "info" }, "C")
    )
    assert.match(markup, /C/)
    assert.doesNotMatch(markup, /lucide-tag/)
  })

  it("tiñe el círculo con el color de la entidad e ignora el tono", () => {
    const markup = renderToStaticMarkup(
      createElement(IconBadge, {
        icon: TagIcon,
        color: "#AA0000",
        tone: "warning",
      })
    )
    assert.match(markup, /border-2/)
    assert.match(markup, /#AA0000/)
    assert.doesNotMatch(markup, /bg-warning\/15/)
  })

  it("no pinta nada dentro cuando no hay icono ni contenido", () => {
    const markup = renderToStaticMarkup(createElement(IconBadge, {}))
    assert.doesNotMatch(markup, /<svg/)
    assert.match(markup, /width:48px/)
  })
})
