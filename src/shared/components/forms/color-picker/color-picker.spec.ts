import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type ColorPickerModule =
  typeof import("@/src/shared/components/forms/color-picker")

let picker: ColorPickerModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  picker = await import("@/src/shared/components/forms/color-picker")
})

after(async () => {
  await dom?.cleanup()
})

function trigger(): HTMLButtonElement {
  const button = dom.container.querySelector<HTMLButtonElement>("button")

  assert.ok(button, "no encontré el disparador")
  return button
}

function panel(): HTMLElement | null {
  return dom.container.querySelector<HTMLElement>('[role="dialog"]')
}

async function openPicker(value: string) {
  const selected: string[] = []
  // Desmonta el selector anterior: si no, su panel sigue abierto.
  await dom.render(null)
  await dom.render(
    // El selector monta su panel dentro de la hoja abierta.
    createElement(
      "div",
      { "data-slot": "drawer-content" },
      createElement(picker.ColorPickerSwatch, {
        value,
        onChange: (next: string) => selected.push(next),
      })
    )
  )
  await act(async () => {
    trigger().click()
  })

  return selected
}

describe("ColorPickerSwatch", () => {
  it("anuncia el color que muestra y abre el panel", async () => {
    await openPicker("#EAB308")

    assert.equal(trigger().getAttribute("aria-label"), "Color #EAB308")
    assert.ok(panel(), "el panel no se abrió")
    assert.equal(
      dom.container
        .querySelector('[aria-label="Mostaza"]')
        ?.getAttribute("aria-pressed"),
      "true"
    )
  })

  it("ofrece las dos listas de la paleta global", async () => {
    await openPicker("#EAB308")
    const tabs = [...dom.container.querySelectorAll('[role="tab"]')].map(
      (tab) => tab.textContent
    )

    assert.deepEqual(tabs, ["Recientes", "Predefinidos"])
  })

  it("entrega el color elegido en hex de seis dígitos", async () => {
    const selected = await openPicker("#EAB308")
    const swatch = dom.container.querySelector<HTMLButtonElement>(
      'button[aria-label="Cobalto"]'
    )

    assert.ok(swatch, "no encontré la muestra Cobalto")
    await act(async () => {
      swatch.click()
    })

    assert.deepEqual(selected, ["#3B82F6"])
  })

  it("no abre cuando está deshabilitado", async () => {
    await dom.render(null)
    await dom.render(
      createElement(
        "div",
        { "data-slot": "drawer-content" },
        createElement(picker.ColorPickerSwatch, {
          value: "#EAB308",
          disabled: true,
        })
      )
    )
    await act(async () => {
      trigger().click()
    })

    assert.equal(trigger().disabled, true)
    assert.equal(panel(), null)
  })

  it("esconde el cuentagotas cuando el navegador no lo tiene", async () => {
    await openPicker("#EAB308")

    assert.equal(
      dom.container.querySelector('[aria-label="Tomar color de la pantalla"]'),
      null
    )
  })
})
