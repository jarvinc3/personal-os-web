import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { HELP_TERMS } from "@/src/modules/help/constants/glossary"

import {
  glossaryTermBySlug,
  hasGlossaryMarks,
  markGlossaryTerms,
  splitGlossaryMarks,
} from "./glossary-highlight.ts"

/** El texto marcado, sin las marcas internas, debe ser el original. */
function markedSlugs(content: string): readonly string[] {
  return markGlossaryTerms(content).slugs
}

describe("markGlossaryTerms", () => {
  it("no toca un mensaje sin términos", () => {
    const content = "Gastaste 1,250 en Netflix."
    const marking = markGlossaryTerms(content)

    assert.equal(marking.marked, content)
    assert.deepEqual(marking.slugs, [])
    assert.equal(hasGlossaryMarks(marking.marked), false)
  })

  it("marca la primera aparición de cada término y no las siguientes", () => {
    const result = markGlossaryTerms("El saldo, el saldo y el saldo.")

    assert.deepEqual(result.slugs, ["saldo"])
    assert.equal(
      splitGlossaryMarks(result.marked).filter(
        (segment) => segment.kind === "term"
      ).length,
      1
    )
  })

  it("reconoce varias palabras del glosario en un mismo mensaje", () => {
    assert.deepEqual(markedSlugs("Tu cuenta y tu tarjeta tienen saldo."), [
      "cuenta",
      "tarjeta",
      "saldo",
    ])
  })

  it("ignora mayúsculas y tildes", () => {
    assert.deepEqual(markedSlugs("LA CATEGORIA y la categoría."), ["categoria"])
  })

  it("no marca partes de otras palabras", () => {
    assert.deepEqual(markedSlugs("Las cuentas suman saldos."), [])
  })

  it("prefiere la frase completa sobre la palabra suelta", () => {
    assert.deepEqual(markedSlugs("Revisa el estado de cuenta."), [
      "estado-de-cuenta",
    ])
  })

  it("deja fuera el código en línea y los bloques de código", () => {
    assert.deepEqual(markedSlugs("Usa `cuenta` para el saldo."), ["saldo"])
    assert.deepEqual(markedSlugs("```\nsaldo = cuenta\n```\nEl saldo sigue."), [
      "saldo",
    ])
  })

  it("deja fuera los enlaces y las URLs sueltas", () => {
    assert.deepEqual(markedSlugs("Ver [cuenta](/finance) y el saldo."), [
      "saldo",
    ])
    assert.deepEqual(markedSlugs("https://ejemplo.test/saldo tiene saldo."), [
      "saldo",
    ])
  })

  it("no marca un término pegado a un monto o a una fecha", () => {
    assert.deepEqual(markedSlugs("5,000saldo y 2026-12-08saldo"), [])
  })

  it("conserva el texto original al quitar las marcas", () => {
    const content = "Tu saldo y tu cuenta de diciembre."
    const segments = splitGlossaryMarks(markGlossaryTerms(content).marked)
    const plain = segments.map((segment) => segment.value).join("")

    assert.equal(plain, content)
  })

  it("parte el texto sin marcas en un solo trozo", () => {
    assert.deepEqual(splitGlossaryMarks("Sin términos."), [
      { kind: "text", value: "Sin términos." },
    ])
  })

  it("resuelve un término por su slug y no inventa otros", () => {
    assert.equal(
      glossaryTermBySlug("saldo")?.term,
      HELP_TERMS.find((term) => term.slug === "saldo")?.term
    )
    assert.equal(glossaryTermBySlug("no-existe"), null)
  })
})
