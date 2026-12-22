import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { CategoryCardRow } from "@/src/modules/finance/shared/components/category-card/category-card-row"

const base = {
  label: "Comida",
  emoji: "icono",
  isSystem: false,
  isLast: true,
  variant: "default" as const,
  disabled: false,
}

function render(
  overrides: Partial<Parameters<typeof CategoryCardRow>[0]> = {}
): string {
  return renderToStaticMarkup(
    createElement(CategoryCardRow, { ...base, ...overrides })
  )
}

describe("CategoryCardRow", () => {
  it("pinta el emoji, el nombre y la descripción de una categoría propia sin marca de propiedad", () => {
    const markup = render({ description: "Súper y restaurantes" })
    assert.match(markup, /Comida/)
    assert.match(markup, /icono/)
    assert.match(markup, /Súper y restaurantes/)
    assert.doesNotMatch(markup, /aria-label="(Personal|Sistema)"/)
  })

  it("solo pinta el candado del sistema cuando showOwnership está activo", () => {
    assert.doesNotMatch(render({ isSystem: true }), /lucide-lock/)
    const markup = render({ isSystem: true, showOwnership: true })
    assert.match(markup, /aria-label="Sistema"/)
    assert.match(markup, /lucide-lock/)
  })

  it("solo pinta la marca personal cuando showOwnership está activo", () => {
    assert.doesNotMatch(render({ isSystem: false }), /aria-label="Personal"/)
    const markup = render({ isSystem: false, showOwnership: true })
    assert.match(markup, /aria-label="Personal"/)
  })

  it("la marca de propiedad no aparece en la variante pick aunque showOwnership esté activo", () => {
    const markup = render({
      variant: "pick",
      isSystem: true,
      showOwnership: true,
    })
    assert.doesNotMatch(markup, /aria-label="(Sistema|Personal)"/)
    assert.doesNotMatch(markup, /lucide-lock/)
  })

  it("dibuja el icono de etiquetas cuando no hay emoji ni icono propio", () => {
    const markup = render({ emoji: null })
    assert.match(markup, /lucide-tags/)
    assert.doesNotMatch(markup, /text-lg/)
  })

  it("prefiere el icono que le pasa la pantalla", () => {
    const markup = render({
      emoji: null,
      leading: createElement("span", { "data-testid": "propio" }, "X"),
    })
    assert.match(markup, /data-testid="propio"/)
    assert.doesNotMatch(markup, /lucide-tags/)
  })

  it("separa las filas no interactivas con una línea, salvo la última", () => {
    assert.match(render({ isLast: false }), /border-b border-border\/60/)
    assert.doesNotMatch(render({ isLast: true }), /border-b border-border\/60/)
  })

  it("abre la fila con un botón y deja su control fuera del botón", () => {
    const markup = render({
      onPress: () => {},
      trailing: createElement("span", { "data-testid": "trailing" }, "más"),
    })
    const trailingAt = markup.indexOf('data-testid="trailing"')
    const buttonEndsAt = markup.indexOf("</button>")
    assert.match(markup, /<button/)
    assert.match(markup, /min-w-0 flex-1/)
    assert.ok(trailingAt > -1)
    assert.ok(buttonEndsAt > -1)
    assert.ok(trailingAt > buttonEndsAt)
  })

  it("deja el control dentro de la fila cuando esta no es interactiva", () => {
    const markup = render({
      trailing: createElement("span", { "data-testid": "trailing" }, "más"),
    })
    const rowTag = markup.slice(0, markup.indexOf(">"))
    assert.doesNotMatch(markup, /<button/)
    assert.ok(markup.indexOf('data-testid="trailing"') > -1)
    assert.doesNotMatch(rowTag, /min-w-0 flex-1/)
  })

  it("atenúa y desactiva una fila sin permitir pulsarla", () => {
    const markup = render({ onPress: () => {}, disabled: true })
    assert.match(markup, /opacity-50/)
    assert.match(markup, /aria-disabled="true"/)
    assert.doesNotMatch(markup, /<button/)
  })

  it("en la variante de selección no pinta el candado", () => {
    const markup = render({ variant: "pick" })
    assert.doesNotMatch(markup, /aria-label="(Sistema|Personal)"/)
  })

  it("en la variante de selección sí pinta el control que le pasan", () => {
    const markup = render({
      variant: "pick",
      trailing: createElement("span", { "data-testid": "trailing" }, "más"),
    })
    assert.match(markup, /data-testid="trailing"/)
  })

  it("en la variante de selección sin icono deja la ficha sobre el fondo de la tarjeta", () => {
    const markup = render({ variant: "pick", emoji: null })
    assert.match(markup, /bg-card/)
    assert.match(markup, /lucide-tags/)
  })

  it("tiñe el fondo con el color de la categoría", () => {
    const markup = render({ color: "#AA0000" })
    assert.match(markup, /color-mix\(in srgb, #AA0000 32%/)
    assert.match(markup, /color-mix\(in srgb, #AA0000 18%/)
  })

  it("pinta igual la card del padre con expandir y la de una hoja", () => {
    const leaf = render({ color: "#AA0000", onPress: () => {} })
    const parent = render({
      color: "#AA0000",
      onPress: () => {},
      trailing: createElement(
        "button",
        { type: "button", "aria-label": "Expandir Comida" },
        "v"
      ),
    })

    for (const markup of [leaf, parent]) {
      assert.match(markup, /rounded-2xl border border-border/)
      assert.match(markup, /bg-\[var\(--category-row-bg\)\]/)
      assert.match(markup, /--category-row-bg:color-mix\(in srgb, #AA0000 32%/)
    }
    assert.match(parent, /aria-label="Expandir Comida"/)
    assert.ok(
      parent.indexOf('aria-label="Expandir Comida"') >
        parent.indexOf("</button>")
    )
  })

  it("pinta la marca de propiedad en la fila interactiva solo con showOwnership", () => {
    const hidden = render({ isSystem: true, onPress: () => {} })
    assert.doesNotMatch(hidden, /aria-label="Sistema"/)
    const visible = render({
      isSystem: true,
      showOwnership: true,
      onPress: () => {},
    })
    assert.match(visible, /aria-label="Sistema"/)
  })
})
