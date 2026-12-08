import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import { useHighlightedCode } from "@/src/shared/hooks/use-highlighted-code"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type ProbeProps = {
  value: string
  language: string
}

let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
})

after(async () => {
  await dom?.cleanup()
})

function HighlightedCodeProbe({ value, language }: ProbeProps) {
  const lines = useHighlightedCode(value, language)

  return createElement(
    "pre",
    null,
    lines.map((line, index) => createElement("code", { key: index }, line))
  )
}

function renderProbe(props: ProbeProps): Promise<void> {
  return dom.render(createElement(HighlightedCodeProbe, props))
}

function lineCount(): number {
  return dom.container.querySelectorAll("pre code").length
}

function tokenCount(): number {
  return dom.container.querySelectorAll("pre code span").length
}

/** El resaltado llega en un módulo aparte: hay que esperar a que se pinte. */
async function waitForTokens(): Promise<void> {
  await dom.waitForScreen(() => {
    assert.ok(tokenCount() > 0, "el código no se resaltó")
  })
}

describe("useHighlightedCode", () => {
  it("resalta el código con el idioma pedido", async () => {
    await renderProbe({ value: "const total = 1", language: "ts" })
    await waitForTokens()

    assert.match(dom.container.textContent ?? "", /const total = 1/)
  })

  it("quita el salto final para no pintar una línea vacía", async () => {
    await renderProbe({ value: "const a = 1\nconst b = 2\n", language: "ts" })
    await waitForTokens()

    assert.equal(lineCount(), 2)
  })

  it("vuelve al texto plano mientras carga el idioma nuevo", async () => {
    await renderProbe({ value: "const total = 1", language: "ts" })
    await waitForTokens()

    await renderProbe({ value: '{"total": 1}', language: "json" })
    await waitForTokens()

    assert.match(dom.container.textContent ?? "", /"total": 1/)
  })
})
