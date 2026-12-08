import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import {
  GalleryTapProvider,
  useGalleryTap,
} from "@/src/modules/galleries/card-gallery/gallery-tap"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

function TapProbe() {
  const { notifyTap } = useGalleryTap()

  return createElement(
    "button",
    { type: "button", onClick: notifyTap },
    "Tocar"
  )
}

describe("GalleryTapProvider", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>

  before(async () => {
    dom = await installTestDom()
  })

  after(async () => {
    await dom?.cleanup()
  })

  let renderCount = 0

  async function renderProvider(): Promise<void> {
    renderCount += 1
    await dom.render(
      createElement(
        GalleryTapProvider,
        { key: `tap-${renderCount}` },
        createElement(TapProbe)
      )
    )
  }

  it("avisa del toque simulado en vez de navegar", async () => {
    await renderProvider()

    assert.doesNotMatch(dom.container.innerHTML, /Toque simulado/)
    dom.container.querySelector<HTMLButtonElement>("button")?.click()

    await dom.waitForScreen(() => {
      assert.match(dom.container.innerHTML, /Toque simulado/)
    })
  })

  it("falla fuera del proveedor en vez de callar el toque", async () => {
    await assert.rejects(
      dom.render(createElement(TapProbe)),
      /useGalleryTap must be used inside GalleryTapProvider/
    )
  })
})
