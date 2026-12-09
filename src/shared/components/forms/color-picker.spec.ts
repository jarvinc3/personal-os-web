import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type ColorPickerSwatchComponent =
  (typeof import("@/src/shared/components/forms/color-picker"))["ColorPickerSwatch"]

let dom: Awaited<ReturnType<typeof installTestDom>>
let ColorPickerSwatch: ColorPickerSwatchComponent

before(async () => {
  dom = await installTestDom()
  // Base UI decide al cargar si hay navegador: el módulo entra tras el DOM.
  ;({ ColorPickerSwatch } =
    await import("@/src/shared/components/forms/color-picker"))
})

after(async () => {
  await dom?.cleanup()
})

async function openPicker(value: string) {
  await dom.render(null)
  await dom.render(
    // El selector monta su popover dentro de la hoja abierta.
    createElement(
      "div",
      { "data-slot": "drawer-content" },
      createElement(ColorPickerSwatch, { value, onChange: () => {} })
    )
  )

  await act(async () => {
    dom.container.querySelector<HTMLButtonElement>("button")?.click()
  })
}

function preset(label: string): HTMLButtonElement {
  const button = dom.container.ownerDocument.querySelector<HTMLButtonElement>(
    `[aria-label="${label}"]`
  )

  assert.ok(button, `no encontré el preset ${label}`)
  return button
}

describe("ColorPickerSwatch", () => {
  it("nombra cada preset en vez de anunciar solo el hex", async () => {
    await openPicker("#eab308")

    assert.equal(preset("Amarillo").getAttribute("aria-label"), "Amarillo")
    assert.equal(preset("Verde").tagName, "BUTTON")
  })

  it("pinta el check en negro sobre un preset claro", async () => {
    await openPicker("#eab308")

    assert.match(preset("Amarillo").innerHTML, /text-black/)
  })

  it("pinta el check en blanco cuando ese extremo contrasta más", async () => {
    await openPicker("#64748b")

    assert.match(preset("Pizarra").innerHTML, /text-white/)
  })
})
