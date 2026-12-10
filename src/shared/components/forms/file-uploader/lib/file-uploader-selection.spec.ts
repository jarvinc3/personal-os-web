import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { resolveFileUploaderConfig } from "./file-uploader-config.ts"
import { selectFiles } from "./file-uploader-selection.ts"

/** Ids predecibles: la prueba no mira cómo se generan. */
function sequentialIds(): () => string {
  let next = 0
  return () => {
    next += 1
    return `id-${next}`
  }
}

function pdfFile(name = "estado.pdf", size = 10): File {
  return new File(["x".repeat(size)], name, { type: "application/pdf" })
}

function imageFile(name: string): File {
  return new File(["x"], name, { type: "image/png" })
}

describe("selectFiles", () => {
  it("acepta lo que cumple tipo y tamaño", () => {
    const selection = selectFiles({
      files: [pdfFile()],
      config: resolveFileUploaderConfig({
        variant: "files",
        accept: ["application/pdf"],
      }),
      existingCount: 0,
      isUploading: false,
      createId: sequentialIds(),
      createPreviewUrl: () => "blob:uno",
    })

    assert.equal(selection.rejected.length, 0)
    assert.equal(selection.accepted.length, 1)
    assert.equal(selection.accepted[0].status, "done")
  })

  it("rechaza el tipo que no está en el accept y dice por qué", () => {
    const selection = selectFiles({
      files: [pdfFile()],
      config: resolveFileUploaderConfig({
        variant: "avatar",
        accept: ["image/*"],
      }),
      existingCount: 0,
      isUploading: false,
      createId: sequentialIds(),
      createPreviewUrl: () => null,
    })

    assert.equal(selection.accepted.length, 0)
    assert.equal(
      selection.rejected[0].message,
      '"estado.pdf" no es un tipo permitido.'
    )
  })

  it("rechaza lo que supera el máximo y nombra el límite", () => {
    const selection = selectFiles({
      files: [pdfFile("grande.pdf", 2048)],
      config: resolveFileUploaderConfig({
        variant: "files",
        accept: ["application/pdf"],
        maxSizeMB: 0.001,
      }),
      existingCount: 0,
      isUploading: false,
      createId: sequentialIds(),
      createPreviewUrl: () => null,
    })

    assert.equal(selection.accepted.length, 0)
    assert.match(selection.rejected[0].message, /supera 1\.0 KB/)
  })

  it("corta cuando no cabe otro archivo", () => {
    const selection = selectFiles({
      files: [pdfFile("uno.pdf"), pdfFile("dos.pdf")],
      config: resolveFileUploaderConfig({
        variant: "files",
        accept: ["application/pdf"],
        maxFiles: 2,
      }),
      existingCount: 1,
      isUploading: false,
      createId: sequentialIds(),
      createPreviewUrl: () => null,
    })

    assert.equal(selection.accepted.length, 1)
    assert.equal(selection.rejected[0].message, "Máximo 2 archivos.")
  })

  it("en una variante de un archivo solo entra el primero", () => {
    const selection = selectFiles({
      files: [imageFile("uno.png"), imageFile("dos.png")],
      config: resolveFileUploaderConfig({ variant: "single-image" }),
      existingCount: 0,
      isUploading: false,
      createId: sequentialIds(),
      createPreviewUrl: () => "blob:x",
    })

    assert.equal(selection.accepted.length, 1)
    assert.equal(selection.rejected.length, 1)
  })

  it("solo crea vista previa de lo que se puede ver", () => {
    const previewsRequested: string[] = []
    selectFiles({
      files: [pdfFile()],
      config: resolveFileUploaderConfig({ variant: "files" }),
      existingCount: 0,
      isUploading: false,
      createId: sequentialIds(),
      createPreviewUrl: (file) => {
        previewsRequested.push(file.name)
        return "blob:x"
      },
    })

    assert.deepEqual(previewsRequested, [], "un PDF no necesita vista previa")
  })
})
