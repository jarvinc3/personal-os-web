import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { ARCHITECTURE_DIAGRAMS } from "@/src/modules/architecture/constants/manifest"
import {
  filterArchitectureDiagrams,
  findArchitectureDiagram,
  isArchitectureSlug,
  toArchitectureGroupFilter,
} from "./architecture-catalog.ts"

describe("isArchitectureSlug", () => {
  it("acepta el formato del manifest", () => {
    assert.equal(isArchitectureSlug("finanzas-atlas"), true)
    assert.equal(isArchitectureSlug("back-erd-finanzas"), true)
  })

  it("rechaza barras, puntos y rutas", () => {
    assert.equal(isArchitectureSlug("../manifest"), false)
    assert.equal(isArchitectureSlug("finanzas/atlas"), false)
    assert.equal(isArchitectureSlug("finanzas.atlas"), false)
    assert.equal(isArchitectureSlug(""), false)
  })
})

describe("findArchitectureDiagram", () => {
  it("encuentra un diagrama publicado", () => {
    const diagram = findArchitectureDiagram("finanzas-atlas")
    assert.equal(diagram?.slug, "finanzas-atlas")
    assert.equal(diagram?.group, "finance")
  })

  it("no inventa un diagrama que no está en el manifest", () => {
    assert.equal(findArchitectureDiagram("back-no-existe"), null)
  })

  it("no acepta un intento de path traversal", () => {
    assert.equal(findArchitectureDiagram("../../etc/passwd"), null)
    assert.equal(findArchitectureDiagram("..%2F..%2Fetc%2Fpasswd"), null)
  })
})

describe("manifest", () => {
  it("no repite slugs y todos apuntan a su carpeta de .archify", () => {
    const slugs = new Set<string>()

    for (const diagram of ARCHITECTURE_DIAGRAMS) {
      assert.equal(slugs.has(diagram.slug), false, diagram.slug)
      slugs.add(diagram.slug)
      assert.match(
        diagram.file,
        new RegExp(
          `^\\.archify/[a-z]+-${diagram.slug}-\\d{8}-\\d{6}/${diagram.slug}\\.html$`
        ),
        diagram.slug
      )
      assert.match(diagram.sourceRevision, /^[a-f0-9]{40}$/, diagram.slug)
      assert.match(diagram.updatedAt, /^\d{4}-\d{2}-\d{2}$/, diagram.slug)
    }
  })

  it("publica los tres grupos", () => {
    const groups = new Set(
      ARCHITECTURE_DIAGRAMS.map((diagram) => diagram.group)
    )
    assert.deepEqual([...groups].sort(), ["back", "finance", "web"])
  })
})

describe("filterArchitectureDiagrams", () => {
  it("filtra por grupo", () => {
    const financeDiagrams = filterArchitectureDiagrams(ARCHITECTURE_DIAGRAMS, {
      group: "finance",
      query: "",
    })
    assert.ok(financeDiagrams.length > 0)
    assert.ok(financeDiagrams.every((diagram) => diagram.group === "finance"))
  })

  it("busca por título y descripción sin distinguir mayúsculas", () => {
    const erdDiagrams = filterArchitectureDiagrams(ARCHITECTURE_DIAGRAMS, {
      group: null,
      query: "  ERD ",
    })
    assert.deepEqual(
      erdDiagrams.map((diagram) => diagram.slug),
      ["back-erd-finanzas"]
    )
  })

  it("devuelve todo con el grupo en todos y sin texto", () => {
    assert.equal(
      filterArchitectureDiagrams(ARCHITECTURE_DIAGRAMS, {
        group: null,
        query: "",
      }).length,
      ARCHITECTURE_DIAGRAMS.length
    )
  })
})

describe("toArchitectureGroupFilter", () => {
  it("solo traduce los tres grupos", () => {
    assert.equal(toArchitectureGroupFilter("web"), "web")
    assert.equal(toArchitectureGroupFilter("all"), null)
    assert.equal(toArchitectureGroupFilter("otro"), null)
  })
})
