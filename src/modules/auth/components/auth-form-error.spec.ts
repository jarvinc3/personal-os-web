import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AuthFormError } from "@/src/modules/auth/components/auth-form-error"

describe("AuthFormError", () => {
  it("explica el fallo con su título y su mensaje", () => {
    const html = renderToStaticMarkup(
      createElement(AuthFormError, {
        title: "Error de autenticación",
        message: "El correo o la contraseña no son correctos.",
      })
    )

    assert.match(html, /Error de autenticación/)
    assert.match(html, /El correo o la contraseña no son correctos\./)
  })
})
