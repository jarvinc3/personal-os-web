import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { CARD_GALLERY_ENTITIES } from "@/src/modules/galleries/card-gallery/entities"
import { cardGalleryVariants } from "@/src/modules/galleries/card-gallery/variants/registry"
import type { GalleryRenderContext } from "@/src/modules/galleries/card-gallery/variants/types"

const CONTEXT: GalleryRenderContext = {
  display: {
    currency: "DOP",
    showCents: true,
    compactNumbers: false,
    locale: "es-DO",
  },
  notifyTap: () => {},
}

/**
 * Estas filas montan el botón del glosario, que abre su picker por ruta y pide
 * el router de Next; su pintado se revisa en la galería de la app.
 */
const ROUTER_DEPENDENT_VARIANT_IDS: ReadonlySet<string> = new Set([
  "tarjeta-detalle",
  "notificacion-no-leida",
  "notificacion-leida",
])

function allVariants() {
  return CARD_GALLERY_ENTITIES.flatMap((entity) => [
    ...cardGalleryVariants(entity.slug),
  ])
}

describe("galería de tarjetas por entidad", () => {
  it("cada entidad del catálogo tiene sus variantes", () => {
    for (const entity of CARD_GALLERY_ENTITIES) {
      const variants = cardGalleryVariants(entity.slug)

      assert.ok(variants.length > 0, `${entity.slug} no tiene variantes`)
      for (const variant of variants) {
        assert.ok(variant.id, `${entity.slug} tiene una variante sin id`)
        assert.ok(variant.label, `${variant.id} no tiene etiqueta`)
        assert.ok(variant.propLabel, `${variant.id} no dice qué prop muestra`)
        assert.ok(variant.height, `${variant.id} no declara su alto`)
        assert.equal(typeof variant.render, "function")
      }
    }
  })

  it("no repite el id de una variante dentro de su entidad", () => {
    for (const entity of CARD_GALLERY_ENTITIES) {
      const ids = cardGalleryVariants(entity.slug).map((variant) => variant.id)

      assert.equal(new Set(ids).size, ids.length, entity.slug)
    }
  })

  it("pinta todas las variantes que no necesitan el router", () => {
    const rendered = allVariants().filter(
      (variant) => !ROUTER_DEPENDENT_VARIANT_IDS.has(variant.id)
    )

    for (const variant of rendered) {
      const html = renderToStaticMarkup(
        createElement("div", null, variant.render(CONTEXT))
      )

      assert.ok(html.length > 0, `${variant.id} no pintó nada`)
    }

    assert.equal(rendered.length, allVariants().length - 3)
  })

  it("las variantes que piden el router siguen en la galería", () => {
    const ids = new Set(allVariants().map((variant) => variant.id))

    for (const id of ROUTER_DEPENDENT_VARIANT_IDS) {
      assert.ok(ids.has(id), `${id} ya no existe: revisa la exclusión`)
    }
  })
})
