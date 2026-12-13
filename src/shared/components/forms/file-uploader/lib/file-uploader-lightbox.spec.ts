import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { fileUploaderLightboxItems } from "./file-uploader-lightbox"
import type {
  FileUploaderCategory,
  FileUploaderEntry,
} from "@/src/shared/components/forms/file-uploader/file-uploader.types"

function entry({
  id,
  category,
  previewUrl = null,
}: {
  id: string
  category: FileUploaderCategory
  previewUrl?: string | null
}): FileUploaderEntry {
  return {
    id,
    name: `${id}.${category}`,
    size: 1024,
    category,
    previewUrl,
    status: "done",
    progress: 100,
    error: null,
    file: null,
  }
}

describe("fileUploaderLightboxItems", () => {
  it("una imagen entra a la galería con su vista previa", () => {
    const items = fileUploaderLightboxItems([
      entry({ id: "portada", category: "image", previewUrl: "blob:portada" }),
    ])

    assert.deepEqual(items, [
      {
        id: "portada",
        name: "portada.image",
        url: "blob:portada",
        fileLabel: "Imagen",
      },
    ])
  })

  it("un documento entra sin URL: enseña su ficha y no se amplía", () => {
    const items = fileUploaderLightboxItems([
      entry({ id: "estado", category: "pdf" }),
    ])

    assert.equal(items[0].url, null)
    assert.equal(items[0].fileLabel, "PDF")
  })

  it("un audio entra con su etiqueta y sin URL", () => {
    const items = fileUploaderLightboxItems([
      entry({ id: "nota", category: "audio", previewUrl: "blob:nota" }),
    ])

    assert.deepEqual(items[0], {
      id: "nota",
      name: "nota.audio",
      url: null,
      fileLabel: "Audio",
    })
  })

  it("conserva el orden de los archivos para pasar de uno a otro", () => {
    const items = fileUploaderLightboxItems([
      entry({ id: "portada", category: "image", previewUrl: "blob:a" }),
      entry({ id: "estado", category: "pdf" }),
    ])

    assert.deepEqual(
      items.map((item) => item.id),
      ["portada", "estado"]
    )
  })
})
