import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import { HelpRichText } from "@/src/modules/help/components/help-rich-text"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

describe("HelpRichText", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>

  before(async () => {
    dom = await installTestDom()
    Object.defineProperty(globalThis, "self", {
      configurable: true,
      writable: true,
      value: globalThis.window,
    })
  })

  after(async () => {
    await dom?.cleanup()
  })

  async function renderText({
    text,
    onNavigate,
  }: {
    text: string
    onNavigate?: () => void
  }): Promise<void> {
    await dom.render(
      createElement(
        TestNextRouter,
        null,
        createElement(HelpRichText, { text, onNavigate })
      )
    )
  }

  it("deja el texto sin enlaces cuando no trae marcas", async () => {
    await renderText({ text: "El presupuesto se revisa cada mes." })

    assert.match(dom.container.innerHTML, /El presupuesto se revisa cada mes\./)
    assert.equal(dom.container.querySelectorAll("a").length, 0)
  })

  it("enlaza el término del glosario", async () => {
    await renderText({ text: "Mira el [[presupuesto|presupuesto]] del mes." })

    const link = dom.container.querySelector("a")
    assert.equal(link?.textContent, "presupuesto")
    assert.match(link?.getAttribute("href") ?? "", /presupuesto/)
  })

  it("enlaza la guía y avisa de la navegación", async () => {
    let navigations = 0
    await renderText({
      text: "Sigue la [[guía de inicio|guia:primeros-pasos]].",
      onNavigate: () => {
        navigations += 1
      },
    })

    const link = dom.container.querySelector("a")
    assert.match(link?.getAttribute("href") ?? "", /primeros-pasos/)
    link?.click()

    await dom.waitForScreen(() => {
      assert.equal(navigations, 1)
    })
  })
})
