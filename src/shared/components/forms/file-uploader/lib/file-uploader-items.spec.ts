import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  appendEntries,
  clampProgress,
  createEntry,
  groupEntries,
  patchEntry,
  removeEntry,
  selectedFile,
  storedEntries,
} from "./file-uploader-items.ts"

function entryOf(name: string, id = name) {
  return createEntry({
    id,
    file: new File(["x"], name, { type: "image/png" }),
    previewUrl: `blob:${name}`,
    isUploading: true,
  })
}

describe("clampProgress", () => {
  it("recorta fuera del rango de la barra", () => {
    assert.equal(clampProgress(-5), 0)
    assert.equal(clampProgress(140), 100)
    assert.equal(clampProgress(42), 42)
  })
})

describe("storedEntries", () => {
  it("pinta un archivo guardado como un elemento terminado sin File", () => {
    const [stored] = storedEntries([
      { name: "logo.png", url: "https://cdn/logo.png", size: 2048 },
    ])

    assert.equal(stored.file, null)
    assert.equal(stored.previewUrl, "https://cdn/logo.png")
    assert.equal(stored.category, "image")
    assert.equal(stored.status, "done")
    assert.equal(stored.progress, 100)
    assert.equal(stored.size, 2048)
  })

  it("respeta la categoría que declare quien lo usa", () => {
    const [stored] = storedEntries([
      { name: "marca", url: "https://cdn/marca", category: "image" },
    ])

    assert.equal(stored.category, "image")
    assert.equal(stored.previewUrl, "https://cdn/marca")
  })

  it("no ofrece vista previa de lo que no se puede ver", () => {
    const [stored] = storedEntries([
      { name: "estado.pdf", url: "https://cdn/estado.pdf" },
    ])

    assert.equal(stored.category, "pdf")
    assert.equal(stored.previewUrl, null)
  })
})

describe("createEntry", () => {
  it("nace en cola cuando lo usa un uploader", () => {
    const entry = entryOf("foto.png")

    assert.equal(entry.status, "queued")
    assert.equal(entry.progress, 0)
    assert.equal(entry.file?.name, "foto.png")
  })

  it("nace terminado cuando solo se elige el archivo", () => {
    const entry = createEntry({
      id: "uno",
      file: new File(["x"], "foto.png", { type: "image/png" }),
      previewUrl: null,
      isUploading: false,
    })

    assert.equal(entry.status, "done")
    assert.equal(entry.progress, 100)
  })
})

describe("appendEntries", () => {
  it("no pasa del límite de la variante", () => {
    const next = appendEntries({
      entries: [entryOf("a")],
      incoming: [entryOf("b"), entryOf("c")],
      limit: 2,
    })

    assert.deepEqual(
      next.map((entry) => entry.name),
      ["a", "b"]
    )
  })
})

describe("removeEntry", () => {
  it("quita solo el archivo pedido", () => {
    const next = removeEntry([entryOf("a"), entryOf("b")], "a")

    assert.deepEqual(
      next.map((entry) => entry.name),
      ["b"]
    )
  })
})

describe("patchEntry", () => {
  it("actualiza estado y progreso sin tocar los demás", () => {
    const next = patchEntry({
      entries: [entryOf("a"), entryOf("b")],
      id: "a",
      patch: { status: "uploading", progress: 140 },
    })

    assert.equal(next[0].status, "uploading")
    assert.equal(next[0].progress, 100, "el progreso se recorta")
    assert.equal(next[1].status, "queued")
  })

  it("guarda el motivo del error", () => {
    const next = patchEntry({
      entries: [entryOf("a")],
      id: "a",
      patch: { status: "error", error: "La clave no es correcta" },
    })

    assert.equal(next[0].status, "error")
    assert.equal(next[0].error, "La clave no es correcta")
  })
})

describe("groupEntries", () => {
  it("separa imágenes, audio o video y documentos", () => {
    const groups = groupEntries([
      createEntry({
        id: "1",
        file: new File(["x"], "a.png", { type: "image/png" }),
        previewUrl: null,
        isUploading: false,
      }),
      createEntry({
        id: "2",
        file: new File(["x"], "b.pdf", { type: "application/pdf" }),
        previewUrl: null,
        isUploading: false,
      }),
      createEntry({
        id: "3",
        file: new File(["x"], "c.mp3", { type: "audio/mpeg" }),
        previewUrl: null,
        isUploading: false,
      }),
    ])

    assert.deepEqual(
      groups.images.map((entry) => entry.name),
      ["a.png"]
    )
    assert.deepEqual(
      groups.media.map((entry) => entry.name),
      ["c.mp3"]
    )
    assert.deepEqual(
      groups.documents.map((entry) => entry.name),
      ["b.pdf"]
    )
  })
})

describe("selectedFile", () => {
  it("devuelve el archivo elegido e ignora los guardados", () => {
    const stored = storedEntries([{ name: "logo.png", url: "https://cdn/l" }])
    const chosen = entryOf("nuevo.png")

    assert.equal(selectedFile([...stored, chosen])?.name, "nuevo.png")
    assert.equal(selectedFile(stored), null)
  })
})
