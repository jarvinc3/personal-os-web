import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { WalletIcon } from "lucide-react"

import {
  SummaryGroup,
  SummarySection,
} from "@/src/shared/components/data-display/summary"

function renderSection(
  props: Partial<Parameters<typeof SummarySection>[0]> = {}
) {
  return renderToStaticMarkup(
    createElement(
      SummarySection,
      { title: "Resumen del mes", ...props },
      createElement("p", null, "Contenido")
    )
  )
}

describe("SummarySection", () => {
  it("pinta el título, el subtítulo y el dato de la derecha", () => {
    const html = renderSection({
      subtitle: "Octubre",
      right: "RD$ 6,500",
      icon: WalletIcon,
    })

    assert.match(html, /Resumen del mes/)
    assert.match(html, /Octubre/)
    assert.match(html, /RD\$ 6,500/)
  })

  it("tiñe la sección cuando llega un color de entidad", () => {
    const html = renderSection({ color: "#0ea5e9", icon: WalletIcon })

    assert.match(html, /color-mix\(in srgb, #0ea5e9 10%, transparent\)/)
    assert.match(html, /color:#0ea5e9/)
  })

  it("sin título no pinta cabecera", () => {
    const html = renderToStaticMarkup(
      createElement(
        SummarySection,
        { subtitle: "Octubre", right: "RD$ 6,500" },
        createElement("p", null, "Contenido")
      )
    )

    assert.doesNotMatch(html, /Octubre/)
    assert.doesNotMatch(html, /RD\$ 6,500/)
    assert.match(html, /Contenido/)
  })

  it("con collapsible agrupa la sección para el despliegue", () => {
    const html = renderSection({ collapsible: true, defaultOpen: true })

    assert.match(html, /group\/summary/)
    assert.match(html, /Resumen del mes/)
    assert.match(html, /Contenido/)
  })

  it("sin collapsible no deja el grupo de despliegue", () => {
    assert.doesNotMatch(renderSection({}), /group\/summary/)
  })
})

describe("SummaryGroup", () => {
  it("separa el concepto con su descripción cuando la hay", () => {
    const withDescription = renderToStaticMarkup(
      createElement(
        SummaryGroup,
        { title: "Tarjetas", description: "Dos activas" },
        createElement("p", null, "Contenido")
      )
    )
    const withoutDescription = renderToStaticMarkup(
      createElement(
        SummaryGroup,
        { title: "Tarjetas" },
        createElement("p", null, "Contenido")
      )
    )

    assert.match(withDescription, /Tarjetas/)
    assert.match(withDescription, /Dos activas/)
    assert.doesNotMatch(withoutDescription, /text-center text-xs/)
    assert.match(withoutDescription, /Contenido/)
  })
})
