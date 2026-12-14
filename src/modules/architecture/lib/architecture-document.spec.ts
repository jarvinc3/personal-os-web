import assert from "node:assert/strict"
import { resolve } from "node:path"
import { describe, it } from "node:test"

import {
  isInsideRoot,
  resolveArchitectureDocumentPath,
} from "./architecture-document.ts"

const PROJECT_ROOT = resolve("/workspace/personal-os-web")
const ROOT = resolve(PROJECT_ROOT, ".archify")

describe("resolveArchitectureDocumentPath", () => {
  it("resuelve un diagrama del manifest dentro de .archify", () => {
    const documentPath = resolveArchitectureDocumentPath({
      slug: "finanzas-atlas",
      projectRoot: PROJECT_ROOT,
    })

    assert.equal(
      isInsideRoot({ root: ROOT, candidate: documentPath ?? "" }),
      true
    )
    assert.match(documentPath ?? "", /[\\/]finanzas-atlas\.html$/)
  })

  it("no resuelve un slug que no está en el manifest", () => {
    assert.equal(
      resolveArchitectureDocumentPath({
        slug: "no-existe",
        projectRoot: PROJECT_ROOT,
      }),
      null
    )
  })

  it("rechaza path traversal, rutas absolutas y separadores", () => {
    for (const slug of [
      "../package.json",
      "../../etc/passwd",
      "..%2F..%2Fetc%2Fpasswd",
      "finanzas-atlas/../../package.json",
      "/etc/passwd",
      "C:\\Windows\\win.ini",
      ".archify/architecture-finanzas-atlas-20261213-223100/finanzas-atlas.html",
    ]) {
      assert.equal(
        resolveArchitectureDocumentPath({
          slug,
          projectRoot: PROJECT_ROOT,
        }),
        null,
        slug
      )
    }
  })
})

describe("isInsideRoot", () => {
  it("acepta un archivo dentro de la carpeta", () => {
    assert.equal(
      isInsideRoot({
        root: ROOT,
        candidate: resolve(ROOT, "diagram/doc.html"),
      }),
      true
    )
  })

  it("rechaza la raíz y una carpeta hermana", () => {
    assert.equal(isInsideRoot({ root: ROOT, candidate: ROOT }), false)
    assert.equal(
      isInsideRoot({
        root: ROOT,
        candidate: resolve(PROJECT_ROOT, ".archify-old/doc.html"),
      }),
      false
    )
    assert.equal(
      isInsideRoot({
        root: ROOT,
        candidate: resolve(PROJECT_ROOT, "package.json"),
      }),
      false
    )
  })
})
