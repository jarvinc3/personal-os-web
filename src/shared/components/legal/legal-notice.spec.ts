import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { LegalNotice } from "@/src/shared/components/legal/legal-notice"
import {
  LANDING_LEGAL_PATHS,
  landingUrl,
} from "@/src/shared/constants/landing.mjs"

function renderNotice(): string {
  return renderToStaticMarkup(createElement(LegalNotice))
}

function hrefs(html: string): string[] {
  return Array.from(html.matchAll(/href="([^"]+)"/g), (match) => match[1])
}

describe("LegalNotice", () => {
  it("enlaza los términos y la política de la landing", () => {
    const html = renderNotice()

    assert.deepEqual(hrefs(html), [
      landingUrl(LANDING_LEGAL_PATHS.terms),
      landingUrl(LANDING_LEGAL_PATHS.privacy),
    ])
  })

  it("abre cada enlace fuera de la app y sin acceso a la pestaña", () => {
    const html = renderNotice()

    assert.equal(html.match(/target="_blank"/g)?.length, 2)
    assert.equal(html.match(/rel="noopener noreferrer"/g)?.length, 2)
  })

  it("dice que crear la cuenta implica aceptar los dos documentos", () => {
    const html = renderNotice()

    assert.match(html, /Al crear una cuenta aceptas los/)
    assert.match(html, /Términos de uso/)
    assert.match(html, /Política de privacidad/)
  })
})
