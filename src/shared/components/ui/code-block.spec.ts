import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockLine,
} from "@/src/shared/components/ui/code-block"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

describe("CodeBlockContent", () => {
  it("numera cada línea cuando se pide", () => {
    const html = renderToStaticMarkup(
      createElement(CodeBlockContent, { lineNumbers: true }, "uno\ndos\n")
    )

    assert.equal(html.match(/data-slot="code-block-line"/g)?.length, 2)
    assert.match(html, /data-numbered="true"/)
    assert.match(html, /counter-reset:line 0/)
  })

  it("respeta la línea inicial de la numeración", () => {
    const html = renderToStaticMarkup(
      createElement(
        CodeBlockContent,
        { lineNumbers: true, startLine: 40 },
        "uno"
      )
    )

    assert.match(html, /counter-reset:line 39/)
  })

  it("deja el contenido tal cual cuando no se numeran las líneas", () => {
    const html = renderToStaticMarkup(
      createElement(CodeBlockContent, null, "uno\ndos")
    )

    assert.doesNotMatch(html, /data-slot="code-block-line"/)
    assert.match(html, /uno\ndos/)
  })

  it("marca el ajuste y el tamaño pequeño en los datos del bloque", () => {
    const html = renderToStaticMarkup(
      createElement(
        CodeBlock,
        { size: "sm" },
        createElement(CodeBlockContent, { wrap: true }, "uno")
      )
    )

    assert.match(html, /data-size="sm"/)
    assert.match(html, /data-wrap="true"/)
  })
})

describe("CodeBlockLine", () => {
  it("conserva la línea vacía como salto para copiar el bloque entero", () => {
    assert.match(
      renderToStaticMarkup(createElement(CodeBlockLine, null)),
      /<span data-slot="code-block-line-content"[^>]*>\n/
    )
  })

  it("pinta la marca de cada variante del diff", () => {
    assert.match(
      renderToStaticMarkup(
        createElement(CodeBlockLine, { variant: "added" }, "más")
      ),
      /data-variant="added"/
    )
    assert.match(
      renderToStaticMarkup(
        createElement(CodeBlockLine, { variant: "removed" }, "menos")
      ),
      /data-variant="removed"/
    )
  })
})

describe("CodeBlockCopyButton", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>
  const clipboardWrites: string[] = []

  before(async () => {
    dom = await installTestDom()
    Object.defineProperty(globalThis.navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          clipboardWrites.push(value)
        },
      },
    })
  })

  after(async () => {
    await dom?.cleanup()
  })

  it("copia el bloque y lo anuncia a quien no ve el icono", async () => {
    await dom.render(
      createElement(CodeBlockCopyButton, { value: "npm install" })
    )
    const button = dom.container.querySelector("button")
    assert.ok(button)
    assert.equal(button.getAttribute("aria-label"), "Copiar código")

    button.click()
    await dom.waitForScreen(() => {
      assert.equal(button.getAttribute("aria-label"), "Copiado")
    })

    assert.deepEqual(clipboardWrites, ["npm install"])
  })
})
