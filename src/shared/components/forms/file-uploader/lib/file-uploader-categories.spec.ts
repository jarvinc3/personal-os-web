import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  audioWaveBars,
  categorizeFile,
  categoryHasPreview,
  describeAccept,
  formatAudioTime,
  formatFileSize,
  matchesAccept,
} from "./file-uploader-categories.ts"

describe("categorizeFile", () => {
  it("reconoce cada familia por el mime", () => {
    assert.equal(categorizeFile({ name: "a", type: "image/png" }), "image")
    assert.equal(categorizeFile({ name: "a", type: "video/mp4" }), "video")
    assert.equal(categorizeFile({ name: "a", type: "audio/mpeg" }), "audio")
    assert.equal(categorizeFile({ name: "a", type: "application/pdf" }), "pdf")
    assert.equal(
      categorizeFile({ name: "a", type: "text/csv" }),
      "document",
      "un texto plano es un documento"
    )
  })

  it("cae en la extensión cuando el mime viene vacío", () => {
    assert.equal(categorizeFile({ name: "Logo.PNG", type: "" }), "image")
    assert.equal(categorizeFile({ name: "estado.pdf", type: "" }), "pdf")
    assert.equal(categorizeFile({ name: "sin-extension", type: "" }), "other")
  })
})

describe("categoryHasPreview", () => {
  it("solo la imagen y el audio se pueden ver antes de subirse", () => {
    assert.equal(categoryHasPreview("image"), true)
    assert.equal(categoryHasPreview("audio"), true)
    assert.equal(categoryHasPreview("pdf"), false)
    assert.equal(categoryHasPreview("document"), false)
  })
})

describe("matchesAccept", () => {
  it("acepta cualquier archivo cuando no hay reglas", () => {
    assert.equal(
      matchesAccept({ name: "a.pdf", type: "application/pdf" }, []),
      true
    )
  })

  it("compara por familia, por tipo exacto y por extensión", () => {
    const rules = ["image/*", "application/pdf", ".docx"]

    assert.equal(
      matchesAccept({ name: "a.png", type: "image/png" }, rules),
      true
    )
    assert.equal(
      matchesAccept({ name: "a.pdf", type: "application/pdf" }, rules),
      true
    )
    assert.equal(
      matchesAccept({ name: "carta.docx", type: "" }, rules),
      true,
      "una extensión se acepta aunque el navegador no dé el mime"
    )
    assert.equal(
      matchesAccept({ name: "a.png", type: "image/png" }, ["application/pdf"]),
      false
    )
  })
})

describe("describeAccept", () => {
  it("nombra las familias conocidas y deja el resto legible", () => {
    assert.equal(describeAccept([]), "Cualquier tipo")
    assert.equal(
      describeAccept(["image/*", "application/pdf", ".docx"]),
      "Imágenes, PDF, DOCX"
    )
  })
})

describe("formatFileSize", () => {
  it("usa la unidad que corresponde sin decimales de más", () => {
    assert.equal(formatFileSize(900), "900 B")
    assert.equal(formatFileSize(2048), "2.0 KB")
    assert.equal(formatFileSize(1_048_576), "1.0 MB")
  })
})

describe("formatAudioTime", () => {
  it("nunca muestra un tiempo negativo o roto", () => {
    assert.equal(formatAudioTime(Number.NaN), "0:00")
    assert.equal(formatAudioTime(-3), "0:00")
    assert.equal(formatAudioTime(75), "1:15")
  })
})

describe("audioWaveBars", () => {
  it("da la misma onda para la misma semilla", () => {
    assert.deepEqual(audioWaveBars("voz.mp3", 8), audioWaveBars("voz.mp3", 8))
    assert.notDeepEqual(
      audioWaveBars("voz.mp3", 8),
      audioWaveBars("otro.mp3", 8)
    )
    assert.equal(audioWaveBars("voz.mp3", 8).length, 8)
  })
})
