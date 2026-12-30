import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { MovementRow } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-row"

const leading = createElement("span", null, "icono")
const value = createElement("span", null, "DOP 10")

describe("MovementRow", () => {
  it("con onPress se pinta como boton y muestra el chevron", () => {
    const html = renderToStaticMarkup(
      createElement(MovementRow, {
        title: "Compra",
        description: "Hoy",
        leading,
        value,
        onPress: () => {},
      })
    )

    assert.match(html, /<button[^>]*type="button"/)
    assert.match(html, /Compra/)
    assert.match(html, /Hoy/)
    assert.match(html, /lucide-chevron-right/)
  })

  it("con href navega como enlace y no pinta el chevron de pulsacion", () => {
    const html = renderToStaticMarkup(
      createElement(MovementRow, {
        title: "Compra",
        leading,
        value,
        href: "/finance/transactions/tx-1",
      })
    )

    assert.match(html, /<a [^>]*href="\/finance\/transactions\/tx-1"/)
    assert.doesNotMatch(html, /<button/)
    assert.doesNotMatch(html, /lucide-chevron-right/)
  })

  it("sin accion ni valor no pinta la columna de acciones", () => {
    const html = renderToStaticMarkup(
      createElement(MovementRow, {
        title: "Compra",
        leading: null,
        showChevron: false,
      })
    )

    assert.doesNotMatch(html, /<button/)
    assert.doesNotMatch(html, /lucide-chevron-right/)
  })

  it("el borde de fila solo aparece si no se puede pulsar", () => {
    const plain = renderToStaticMarkup(
      createElement(MovementRow, {
        title: "Compra",
        leading,
        value,
        isLast: false,
      })
    )
    const pressable = renderToStaticMarkup(
      createElement(MovementRow, {
        title: "Compra",
        leading,
        value,
        isLast: false,
        onPress: () => {},
      })
    )

    assert.match(plain, /border-b border-border\/60/)
    assert.doesNotMatch(pressable, /border-b border-border\/60/)
  })

  it("tine la fila con el color de la categoria", () => {
    const html = renderToStaticMarkup(
      createElement(MovementRow, {
        title: "Compra",
        leading,
        value,
        accentColor: "#ABC123",
      })
    )

    assert.match(html, /color-mix\(in srgb, #ABC123 32%, var\(--card\)\)/)
    assert.doesNotMatch(html, /border-left/)
  })

  it("sin acento la superficie neutra contrasta con el fondo de la pagina", () => {
    const neutral = renderToStaticMarkup(
      createElement(MovementRow, {
        title: "Compra",
        leading,
        value,
        fallbackSurface: "neutral",
      })
    )
    const tinted = renderToStaticMarkup(
      createElement(MovementRow, {
        title: "Compra",
        leading,
        value,
        accentColor: "#ABC123",
        fallbackSurface: "neutral",
      })
    )

    assert.match(neutral, /var\(--foreground\) 12%, var\(--card\)/)
    assert.match(tinted, /#ABC123 32%/)
    assert.doesNotMatch(tinted, /--foreground/)
  })

  it("el trailing suelto no arrastra el chevron", () => {
    const html = renderToStaticMarkup(
      createElement(MovementRow, {
        title: "Compra",
        leading,
        trailing: createElement("span", null, "pendiente"),
        showChevron: false,
      })
    )

    assert.match(html, /pendiente/)
    assert.doesNotMatch(html, /lucide-chevron-right/)
  })

  it("es más compacta entre el icono y el contenido sin tocar otras vistas", () => {
    const html = renderToStaticMarkup(
      createElement(MovementRow, {
        title: "Compra",
        leading,
        value,
      })
    )

    assert.match(html, /gap-2/)
    assert.doesNotMatch(html, /gap-3/)
  })

  it("en selección la marca ocupa el lugar del icono y no pinta el leading", () => {
    const selected = renderToStaticMarkup(
      createElement(MovementRow, {
        title: "Compra",
        leading,
        value,
        selection: { selected: true },
        onPress: () => {},
      })
    )
    const unselected = renderToStaticMarkup(
      createElement(MovementRow, {
        title: "Compra",
        leading,
        value,
        selection: { selected: false },
        onPress: () => {},
      })
    )

    assert.doesNotMatch(selected, /icono/)
    assert.match(selected, /data-slot="item-media"/)
    assert.match(selected, /lucide-check/)
    assert.match(selected, /border-info/)
    assert.match(selected, /aria-pressed="true"/)

    assert.doesNotMatch(unselected, /icono/)
    assert.match(unselected, /data-slot="item-media"/)
    assert.doesNotMatch(unselected, /lucide-check/)
    assert.match(unselected, /border-border/)
    assert.match(unselected, /aria-pressed="false"/)
  })
})
