import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  canNavigateFileLightbox,
  fileLightboxItemIndex,
  fileLightboxSlides,
  type FileLightboxItem,
} from "./file-lightbox"

function imageItem(id: string): FileLightboxItem {
  return {
    id,
    name: `${id}.png`,
    url: `blob:${id}`,
    fileLabel: "Imagen",
  }
}

function pdfItem(id: string): FileLightboxItem {
  return { id, name: `${id}.pdf`, url: null, fileLabel: "PDF" }
}

describe("fileLightboxItemIndex", () => {
  it("encuentra el archivo que se tocó", () => {
    const items = [imageItem("portada"), pdfItem("estado")]

    assert.equal(fileLightboxItemIndex(items, "estado"), 1)
  })

  it("devuelve -1 cuando el archivo ya no está en la lista", () => {
    assert.equal(fileLightboxItemIndex([imageItem("portada")], "borrado"), -1)
  })
})

describe("canNavigateFileLightbox", () => {
  it("no navega con un solo archivo", () => {
    assert.equal(canNavigateFileLightbox([imageItem("portada")]), false)
  })

  it("navega en cuanto hay más de uno", () => {
    assert.equal(
      canNavigateFileLightbox([imageItem("portada"), pdfItem("estado")]),
      true
    )
  })
})

describe("fileLightboxSlides", () => {
  it("una imagen se abre como imagen, con su nombre de texto alternativo", () => {
    const slides = fileLightboxSlides([imageItem("portada")])

    assert.deepEqual(slides, [
      { type: "image", src: "blob:portada", alt: "portada.png" },
    ])
  })

  it("un archivo que no es imagen enseña su ficha y no lleva imagen", () => {
    const slides = fileLightboxSlides([pdfItem("estado")])

    assert.deepEqual(slides, [
      {
        type: "file-document",
        name: "estado.pdf",
        fileLabel: "PDF",
      },
    ])
    assert.equal(
      "src" in slides[0],
      false,
      "el documento no tiene imagen que ampliar"
    )
  })

  it("respeta el orden de la lista para pasar de uno a otro", () => {
    const slides = fileLightboxSlides([pdfItem("estado"), imageItem("portada")])

    assert.deepEqual(
      slides.map((slide) => slide.type),
      ["file-document", "image"]
    )
  })
})
