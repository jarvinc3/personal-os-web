import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import { GalleryTapProvider } from "@/src/modules/galleries/card-gallery/gallery-tap"
import { GalleryVariantRow } from "@/src/modules/galleries/card-gallery/variant-row"
import type { GalleryVariant } from "@/src/modules/galleries/card-gallery/variants/types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

const DISPLAY = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

function buildVariant(overrides: Partial<GalleryVariant> = {}): GalleryVariant {
  return {
    id: "cuenta-completa",
    label: "Completa con color",
    propLabel: 'variant="full"',
    height: "≈ 76 px",
    render: () => createElement("span", null, "Cuenta"),
    ...overrides,
  }
}

describe("GalleryVariantRow", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>

  before(async () => {
    dom = await installTestDom()
  })

  after(async () => {
    await dom?.cleanup()
  })

  async function renderRow(variant: GalleryVariant): Promise<void> {
    await dom.render(
      createElement(
        GalleryTapProvider,
        null,
        createElement(GalleryVariantRow, { variant, display: DISPLAY })
      )
    )
  }

  it("etiqueta la variante con su prop y su alto", async () => {
    await renderRow(buildVariant())

    assert.match(dom.container.innerHTML, /Completa con color/)
    assert.match(dom.container.innerHTML, /variant="full"/)
    assert.match(dom.container.innerHTML, /76 px/)
    assert.match(dom.container.innerHTML, /Cuenta/)
    assert.doesNotMatch(dom.container.innerHTML, /Borrador/)
  })

  it("marca la variante que todavía es un borrador", async () => {
    await renderRow(buildVariant({ isDraft: true }))

    assert.match(dom.container.innerHTML, /Borrador/)
  })
})
