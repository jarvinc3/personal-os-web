import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type UploaderModule =
  typeof import("@/src/shared/components/forms/file-uploader")

let uploader: UploaderModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  URL.createObjectURL = () => "blob:prueba"
  URL.revokeObjectURL = () => {}
  uploader = await import("@/src/shared/components/forms/file-uploader")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function bodyText(): string {
  return dom.container.ownerDocument.body.textContent ?? ""
}

function bodyButton(label: string): HTMLButtonElement {
  const found = Array.from(
    dom.container.ownerDocument.querySelectorAll<HTMLButtonElement>("button")
  ).find((button) => button.getAttribute("aria-label") === label)
  assert.ok(found, `no encontré el botón «${label}»`)
  return found
}

function arrowButton(label: string): HTMLButtonElement {
  const found = Array.from(
    dom.container.ownerDocument.querySelectorAll<HTMLButtonElement>("button")
  ).find((button) => button.getAttribute("aria-label") === label)
  assert.ok(found, `no encontré la flecha «${label}»`)
  return found
}

async function click(button: HTMLButtonElement): Promise<void> {
  await act(async () => {
    button.click()
  })
}

describe("FileLightbox", () => {
  it("abre el archivo tocado, enseña su ficha y se cierra", async () => {
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "files",
        storedFiles: [{ name: "estado.pdf", url: "https://cdn/estado.pdf" }],
        onRemoveStored: () => {},
      })
    )

    await click(bodyButton("Ver estado.pdf a pantalla completa"))

    await dom.waitForScreen(() => {
      assert.match(bodyText(), /estado\.pdf/)
      assert.match(bodyText(), /PDF · sin vista previa/)
    })

    await click(bodyButton("Cerrar"))

    await dom.waitForScreen(() => {
      assert.doesNotMatch(bodyText(), /sin vista previa/)
    })
  })

  it("no ofrece navegación cuando la lista tiene un solo archivo", async () => {
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "files",
        storedFiles: [{ name: "estado.pdf", url: "https://cdn/estado.pdf" }],
        onRemoveStored: () => {},
      })
    )

    await click(bodyButton("Ver estado.pdf a pantalla completa"))

    await dom.waitForScreen(() => {
      assert.match(bodyText(), /sin vista previa/)
    })
    assert.equal(arrowButton("Siguiente").disabled, true)
    assert.equal(arrowButton("Anterior").disabled, true)
  })
})
