import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type FileUploaderModule =
  typeof import("@/src/shared/components/forms/file-uploader")

let uploader: FileUploaderModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  // jsdom no crea URL de objeto y no tiene el runtime de `next/image`; las
  // pruebas usan archivos sin vista previa y no prueban la miniatura.
  URL.createObjectURL = () => "blob:prueba"
  URL.revokeObjectURL = () => {}
  uploader = await import("@/src/shared/components/forms/file-uploader")
})

beforeEach(async () => {
  // Desmonta lo anterior: un elemento en salida seguir�a animando.
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function pdfFile(name: string): File {
  return new File(["x"], name, { type: "application/pdf" })
}

/** jsdom no trae `DataTransfer`: el input recibe una lista con la misma forma. */
async function pickFiles(files: readonly File[]) {
  const input =
    dom.container.querySelector<HTMLInputElement>('input[type="file"]')
  assert.ok(input, "no encontré el input de archivos")

  await act(async () => {
    Object.defineProperty(input, "files", {
      configurable: true,
      value: [...files],
    })
    input.dispatchEvent(new window.Event("change", { bubbles: true }))
  })
}

describe("FileUploader", () => {
  it("pinta la zona de subida con su pista", async () => {
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "files",
        accept: ["application/pdf"],
        maxSizeMB: 10,
        label: "Estado de cuenta",
      })
    )

    assert.ok(dom.container.querySelector('button[type="button"]'))
    assert.match(dom.container.textContent ?? "", /Estado de cuenta/)
    assert.match(dom.container.textContent ?? "", /PDF · máx\. 10 MB/)
  })

  it("rechaza un tipo que no está permitido y lo avisa", async () => {
    const seen: string[] = []
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "files",
        accept: ["application/pdf"],
        onError: (message: string) => seen.push(message),
      })
    )
    await pickFiles([new File(["x"], "foto.png", { type: "image/png" })])

    assert.deepEqual(seen, ['"foto.png" no es un tipo permitido.'])
    assert.match(dom.container.textContent ?? "", /no es un tipo permitido/)
    assert.equal(
      dom.container.querySelector('[aria-label="Quitar foto.png"]'),
      null,
      "el archivo rechazado no entra a la lista"
    )
  })

  it("acepta un archivo y lo entrega a quien lo usa", async () => {
    const sizes: number[] = []
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "files",
        accept: ["application/pdf"],
        onChange: (entries: readonly unknown[]) => sizes.push(entries.length),
      })
    )
    await pickFiles([pdfFile("enero.pdf")])

    assert.deepEqual(sizes, [1])
    assert.match(dom.container.textContent ?? "", /enero\.pdf/)
  })

  it("entrega el archivo elegido a la subida", async () => {
    const uploaded: string[] = []
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "files",
        accept: ["application/pdf"],
        upload: async (file: File) => {
          uploaded.push(file.name)
        },
      })
    )
    await pickFiles([pdfFile("estado.pdf")])

    assert.deepEqual(uploaded, ["estado.pdf"])
  })

  it("pinta un archivo guardado y avisa cuando se quiere quitar", async () => {
    const removed: string[] = []
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "files",
        storedFiles: [{ name: "estado.pdf", url: "https://cdn/estado.pdf" }],
        onRemoveStored: (file: { name: string }) => removed.push(file.name),
      })
    )
    assert.match(dom.container.textContent ?? "", /estado\.pdf/)

    const removeButton = dom.container.querySelector<HTMLButtonElement>(
      'button[aria-label="Quitar estado.pdf"]'
    )
    assert.ok(removeButton, "falta la acción de quitar")

    await act(async () => {
      removeButton.click()
    })
    await dom.waitForScreen(() => {
      assert.deepEqual(removed, ["estado.pdf"])
    })
  })

  it("no ofrece quitar un archivo guardado si nadie sabe quitarlo", async () => {
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "files",
        storedFiles: [{ name: "estado.pdf", url: "https://cdn/estado.pdf" }],
      })
    )

    assert.equal(
      dom.container.querySelector('button[aria-label="Quitar estado.pdf"]'),
      null
    )
  })

  it("se deshabilita cuando el formulario está pendiente", async () => {
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "avatar",
        disabled: true,
      })
    )

    const trigger = dom.container.querySelector<HTMLButtonElement>("button")
    assert.equal(trigger?.disabled, true)
    assert.equal(
      dom.container.querySelector<HTMLInputElement>('input[type="file"]')
        ?.disabled,
      true
    )
  })
})
