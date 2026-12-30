import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { Avatar, AvatarFallback, AvatarImage } from "./avatar"

describe("Avatar", () => {
  it("apila imagen y fallback en el mismo círculo mientras carga", () => {
    const html = renderToStaticMarkup(
      createElement(
        Avatar,
        null,
        createElement(AvatarImage, {
          keepMounted: true,
          src: "https://example.com/logo.png",
          alt: "Banco",
        }),
        createElement(AvatarFallback, null, "BA")
      )
    )

    assert.match(html, /data-slot="avatar-image"/)
    assert.match(html, /data-slot="avatar-fallback"/)
    assert.match(html, /data-\[loading\]:hidden/)
    assert.match(html, /data-\[error\]:hidden/)
    assert.match(html, /absolute inset-0/)
  })
})
