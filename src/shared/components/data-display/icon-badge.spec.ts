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
    assert.match(markup, /color-mix\(in srgb, #AA0000 10%, transparent\)/)
    assert.match(markup, /color-mix\(in srgb, #AA0000 20%, transparent\)/)
    assert.doesNotMatch(markup, /bg-warning\/15/)
  })

  it("la variante fuerte da un fondo opaco y un borde solido", () => {
    const markup = renderToStaticMarkup(
      createElement(IconBadge, {
        icon: TagIcon,
        color: "#AA0000",
        variant: "strong",
      })
    )
    assert.match(markup, /color-mix\(in srgb, #AA0000 22%, var\(--card\)\)/)
    assert.match(markup, /border-2/)
    assert.match(markup, /border-color:#AA0000/)
  })

  it("acepta un color que no sea hexadecimal de seis dígitos", () => {
    const markup = renderToStaticMarkup(
      createElement(IconBadge, {
        icon: TagIcon,
        color: "oklch(0.6 0.16 245)",
      })
    )

    assert.match(
      markup,
      /color-mix\(in srgb, oklch\(0\.6 0\.16 245\) 10%, transparent\)/
    )
    assert.match(
      markup,
      /color-mix\(in srgb, oklch\(0\.6 0\.16 245\) 20%, transparent\)/
    )
  })

  it("no pinta nada dentro cuando no hay icono ni contenido", () => {
    const markup = renderToStaticMarkup(createElement(IconBadge, {}))
    assert.doesNotMatch(markup, /<svg/)
    assert.match(markup, /width:48px/)
  })
})
