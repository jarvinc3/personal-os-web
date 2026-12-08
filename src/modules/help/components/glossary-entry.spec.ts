import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import { GlossaryEntry } from "@/src/modules/help/components/glossary-entry"
import { HELP_TERMS } from "@/src/modules/help/constants/glossary"
import type { HelpTerm } from "@/src/modules/help/types/help.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

const RELATED_SLUG = HELP_TERMS[0]?.slug ?? ""

function buildTerm(overrides: Partial<HelpTerm> = {}): HelpTerm {
  return {
    slug: "presupuesto",
    term: "Presupuesto",
    definition: "El tope de gasto de un mes.",
    ...overrides,
  }
}

describe("GlossaryEntry", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>

  before(async () => {
    dom = await installTestDom()
    // El enlace de Next programa su precarga en el trabajador (`self`), que
    // jsdom deja solo dentro de `window`.
    Object.defineProperty(globalThis, "self", {
      configurable: true,
      writable: true,
      value: globalThis.window,
    })
  })

  after(async () => {
    await dom?.cleanup()
  })

  async function renderEntry({
    term = buildTerm(),
    highlighted = false,
    onTermPress,
  }: {
    term?: HelpTerm
    highlighted?: boolean
    onTermPress?: () => void
  } = {}): Promise<void> {
    await dom.render(
      createElement(
        TestNextRouter,
        null,
        createElement(GlossaryEntry, { term, highlighted, onTermPress })
      )
    )
  }

  it("explica el término con su definición", async () => {
    await renderEntry()

    assert.match(dom.container.innerHTML, /Presupuesto/)
    assert.match(dom.container.innerHTML, /El tope de gasto de un mes\./)
    assert.doesNotMatch(dom.container.innerHTML, /Ver también/)
  })

  it("resalta el término buscado", async () => {
    await renderEntry({ highlighted: true })

    assert.match(dom.container.innerHTML, /ring-primary\/30/)
  })

  it("enlaza los términos relacionados que existen", async () => {
    await renderEntry({
      term: buildTerm({ related: [RELATED_SLUG, "no-existe"] }),
    })

    assert.match(dom.container.innerHTML, /Ver también:/)
    const links = dom.container.querySelectorAll("a")
    assert.equal(links.length, 1)
    assert.ok(links[0]?.getAttribute("href")?.includes(RELATED_SLUG))
  })

  it("avisa del toque de un término relacionado", async () => {
    let presses = 0
    await renderEntry({
      term: buildTerm({ related: [RELATED_SLUG] }),
      onTermPress: () => {
        presses += 1
      },
    })

    dom.container.querySelector<HTMLAnchorElement>("a")?.click()

    await dom.waitForScreen(() => {
      assert.equal(presses, 1)
    })
  })
})
