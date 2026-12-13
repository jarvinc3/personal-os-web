import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type CropModule = typeof import("@/src/shared/components/media/avatar-crop")
type UploaderModule =
  typeof import("@/src/shared/components/forms/file-uploader")

let crop: CropModule
let uploader: UploaderModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  // jsdom no crea URL de objeto; el recorte solo necesita una ruta de imagen.
  URL.createObjectURL = () => "blob:prueba"
  URL.revokeObjectURL = () => {}
  crop = await import("@/src/shared/components/media/avatar-crop")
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
  ).find((button) => button.textContent?.includes(label))
  assert.ok(found, `no encontré el botón «${label}»`)
  return found
}

async function click(button: HTMLButtonElement): Promise<void> {
  await act(async () => {
    button.click()
  })
}

/** jsdom no trae `DataTransfer`: el input recibe una lista con la misma forma. */
async function pickPhoto(name: string, type = "image/png"): Promise<void> {
  const input =
    dom.container.querySelector<HTMLInputElement>('input[type="file"]')
  assert.ok(input, "no encontré el input de la foto")

  await act(async () => {
    Object.defineProperty(input, "files", {
      configurable: true,
      value: [new File(["x"], name, { type })],
    })
    input.dispatchEvent(new window.Event("change", { bubbles: true }))
  })
}

describe("AvatarCropDialog", () => {
  it("abre el recorte con la foto y no la entrega hasta confirmar", async () => {
    const uploaded: string[] = []
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "avatar",
        upload: async (file: File) => {
          uploaded.push(file.name)
        },
      })
    )

    await pickPhoto("retrato.png")

    await dom.waitForScreen(() => {
      assert.match(bodyText(), /Encuadra tu foto/)
    })
    assert.deepEqual(uploaded, [], "nada se sube antes del encuadre")
    assert.equal(
      dom.container.querySelector('[aria-label="Quitar retrato.png"]'),
      null,
      "la foto todavía no está en la lista"
    )
  })

  it("cancelar cierra el recorte y conserva la foto anterior", async () => {
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "avatar",
        storedFiles: [
          { name: "contrato.pdf", url: "https://cdn/contrato.pdf" },
        ],
        onRemoveStored: () => {},
      })
    )

    await pickPhoto("nueva.png")
    await dom.waitForScreen(() => {
      assert.match(bodyText(), /Encuadra tu foto/)
    })

    await click(bodyButton("Cancelar"))

    await dom.waitForScreen(() => {
      assert.doesNotMatch(bodyText(), /Encuadra tu foto/)
    })
    assert.ok(
      dom.container.querySelector('[aria-label="Quitar la imagen"]'),
      "sigue la foto que había"
    )
  })

  it("avisa de una foto fuera de tamaño sin abrir el recorte", async () => {
    const seen: string[] = []
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "avatar",
        maxSizeMB: 1,
        onError: (message: string) => seen.push(message),
      })
    )

    await act(async () => {
      const input =
        dom.container.querySelector<HTMLInputElement>('input[type="file"]')
      assert.ok(input, "no encontré el input de la foto")
      Object.defineProperty(input, "files", {
        configurable: true,
        value: [
          new File([new Uint8Array(2 * 1024 * 1024)], "pesada.png", {
            type: "image/png",
          }),
        ],
      })
      input.dispatchEvent(new window.Event("change", { bubbles: true }))
    })

    await dom.waitForScreen(() => {
      assert.deepEqual(seen, ['"pesada.png" supera 1.0 MB.'])
    })
    assert.doesNotMatch(bodyText(), /Encuadra tu foto/)
  })

  it("amplía con los botones y no pasa del zoom máximo", async () => {
    const cancelled: number[] = []
    await dom.render(
      createElement(crop.AvatarCropDialog, {
        photo: {
          file: new File(["x"], "retrato.png", { type: "image/png" }),
          url: "blob:prueba",
        },
        onCancel: () => cancelled.push(1),
        onConfirm: () => {},
      })
    )

    await dom.waitForScreen(() => {
      assert.match(bodyText(), /100%/)
    })

    const zoomIn = dom.container.ownerDocument.querySelector<HTMLButtonElement>(
      'button[aria-label="Ampliar la foto"]'
    )
    assert.ok(zoomIn, "falta el control para ampliar")

    await click(zoomIn)
    assert.match(bodyText(), /150%/)

    await click(zoomIn)
    await click(zoomIn)
    await click(zoomIn)

    assert.match(bodyText(), /300%/, "el zoom se queda en el máximo")
    assert.equal(zoomIn.disabled, true, "ya no se puede ampliar más")
    assert.deepEqual(cancelled, [], "ampliar no cancela el recorte")
  })
})
