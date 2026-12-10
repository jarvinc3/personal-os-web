import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { FileUploaderAvatar } from "./file-uploader-avatar"
import { FileUploaderEntryTile } from "./file-uploader-entry-tile"
import { FileUploaderPreview } from "./file-uploader-preview"
import { FileUploaderProgressBar } from "./file-uploader-progress"
import type {
  FileUploaderEntry,
  FileUploaderStatus,
} from "./file-uploader.types"

type FileUploaderModule =
  typeof import("@/src/shared/components/forms/file-uploader")

let uploader: FileUploaderModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  // jsdom no crea URL de objeto y no tiene el runtime de `next/image`; las
  // pruebas usan archivos sin miniatura y no prueban la imagen.
  URL.createObjectURL = () => "blob:prueba"
  URL.revokeObjectURL = () => {}
  // El fixture deja los observadores en `window`; la cuadrícula usa el global.
  Object.assign(globalThis, { ResizeObserver: window.ResizeObserver })
  uploader = await import("@/src/shared/components/forms/file-uploader")
})

beforeEach(async () => {
  // Desmonta lo anterior: un elemento en salida seguiría animando.
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function pdfFile(name: string): File {
  return new File(["x"], name, { type: "application/pdf" })
}

function text(): string {
  return dom.container.textContent ?? ""
}

function dropZone(): HTMLElement {
  const target = dom.container.querySelector<HTMLElement>("div.relative")
  assert.ok(target, "no encontré la zona de arrastre")
  return target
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

async function dropFiles(files: readonly File[]) {
  await act(async () => {
    const event = new window.Event("drop", { bubbles: true, cancelable: true })
    Object.defineProperty(event, "dataTransfer", {
      value: { files: [...files] },
    })
    dropZone().dispatchEvent(event)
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
    assert.match(text(), /Estado de cuenta/)
    assert.match(text(), /PDF · máx\. 10 MB/)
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
    assert.match(text(), /no es un tipo permitido/)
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
    assert.match(text(), /enero\.pdf/)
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
    assert.match(text(), /estado\.pdf/)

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

describe("FileUploader, estados y variantes", () => {
  it("muestra el archivo mientras sube, sin porcentaje inventado", async () => {
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "files",
        accept: ["application/pdf"],
        upload: () => new Promise<void>(() => {}),
      })
    )
    await dropFiles([pdfFile("pendiente.pdf")])

    assert.match(text(), /pendiente\.pdf/)
    assert.ok(
      dom.container.querySelector('[role="img"][aria-label="Subiendo"]'),
      "falta el estado de subida"
    )
    assert.match(text(), /0%/)
  })

  it("deja el archivo con su motivo cuando la subida falla", async () => {
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "files",
        accept: ["application/pdf"],
        upload: async () => {
          throw new Error("Falló la red")
        },
      })
    )
    await dropFiles([pdfFile("roto.pdf")])

    await dom.waitForScreen(() => {
      assert.match(text(), /Falló la red/)
    })
  })

  it("pinta una cuadrícula cuando la variante es de varias imágenes", async () => {
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "multi-image",
        storedFiles: [
          { name: "estado.pdf", url: "https://cdn/estado.pdf", size: 2048 },
        ],
      })
    )

    assert.match(
      text(),
      /2\.0 KB/,
      "la miniatura muestra el tamaño del archivo"
    )
    assert.equal(
      dom.container.querySelector('button[aria-label="Quitar estado.pdf"]'),
      null,
      "sin onRemoveStored no se ofrece quitar"
    )
  })

  it("avisa que se está arrastrando y suelta al salir", async () => {
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "single-image",
        accept: ["application/pdf"],
      })
    )

    await act(async () => {
      dropZone().dispatchEvent(new window.Event("dragenter", { bubbles: true }))
    })
    assert.match(text(), /Suelta aquí/)

    await act(async () => {
      dropZone().dispatchEvent(new window.Event("dragleave", { bubbles: true }))
    })
    assert.doesNotMatch(text(), /Suelta aquí/)
  })

  it("muestra la imagen guardada a lo ancho sin pedir un archivo nuevo", async () => {
    await dom.render(
      createElement(uploader.FileUploader, {
        variant: "single-image",
        storedFiles: [{ name: "estado.pdf", url: "https://cdn/estado.pdf" }],
      })
    )

    assert.match(text(), /Cambiar/)
    assert.match(text(), /estado\.pdf/)
  })

  it("pinta el audio elegido con su nombre y su reproductor", async () => {
    await dom.render(createElement(uploader.FileUploader, { variant: "files" }))
    await dropFiles([new File(["x"], "nota.mp3", { type: "audio/mpeg" })])

    assert.match(text(), /nota\.mp3/)
    assert.ok(
      dom.container.querySelector(
        'button[aria-label="Reproducir audio: nota.mp3"]'
      )
    )
  })
})

/** Un archivo sin miniatura: lo que se prueba son sus estados, no la imagen. */
function entryIn(
  status: FileUploaderStatus,
  patch: Partial<FileUploaderEntry> = {}
): FileUploaderEntry {
  return {
    id: "entrada-1",
    name: "estado.pdf",
    size: 2048,
    category: "pdf",
    previewUrl: null,
    status,
    progress: 40,
    error: null,
    file: null,
    ...patch,
  }
}

describe("FileUploader, piezas de un archivo", () => {
  it("la marca muestra el anillo mientras sube y no deja quitarla", async () => {
    await dom.render(
      createElement(FileUploaderAvatar, {
        entry: entryIn("uploading"),
        isDragging: false,
        disabled: false,
        canRemove: true,
        onPick: () => {},
        onRemove: () => {},
      })
    )

    assert.match(text(), /40%/, "el anillo escribe el avance")
    assert.equal(
      dom.container.querySelector('button[aria-label="Quitar la imagen"]'),
      null
    )
  })

  it("la marca escribe el motivo cuando la subida falla", async () => {
    await dom.render(
      createElement(FileUploaderAvatar, {
        entry: entryIn("error", { error: "Falló la red" }),
        isDragging: false,
        disabled: false,
        canRemove: false,
        onPick: () => {},
        onRemove: () => {},
      })
    )

    assert.match(text(), /Falló la red/)
  })

  it("la imagen ancha avisa del error y esconde Eliminar si no se puede", async () => {
    await dom.render(
      createElement(FileUploaderPreview, {
        entry: entryIn("error", { error: "No se pudo subir" }),
        disabled: false,
        canRemove: false,
        onPick: () => {},
        onRemove: () => {},
      })
    )

    assert.match(text(), /No se pudo subir/)
    assert.match(text(), /Cambiar/)
    assert.doesNotMatch(text(), /Eliminar/)
  })

  it("la miniatura escribe el avance mientras sube y la marca al terminar", async () => {
    await dom.render(
      createElement(FileUploaderEntryTile, {
        entry: entryIn("uploading"),
        canRemove: false,
        onRemove: () => {},
      })
    )
    assert.match(text(), /40%/)
    assert.ok(dom.container.querySelector('[role="progressbar"]'))

    await dom.render(null)
    await dom.render(
      createElement(FileUploaderEntryTile, {
        entry: entryIn("done"),
        canRemove: true,
        onRemove: () => {},
      })
    )
    assert.ok(dom.container.querySelector('[role="img"][aria-label="Subido"]'))
    assert.match(text(), /2\.0 KB/)
  })

  it("la barra cambia de color cuando el archivo falla", async () => {
    await dom.render(
      createElement(FileUploaderProgressBar, { value: 30, status: "error" })
    )

    const bar = dom.container.querySelector('[role="progressbar"]')
    assert.equal(bar?.getAttribute("aria-valuenow"), "30")
    assert.match(
      bar?.innerHTML ?? "",
      /bg-destructive/,
      "un archivo con error pinta la barra en rojo"
    )
  })
})
