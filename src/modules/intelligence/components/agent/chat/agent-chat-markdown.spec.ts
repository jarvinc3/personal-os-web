import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AgentChatMarkdown } from "@/src/modules/intelligence/components/agent/chat/agent-chat-markdown"

function renderMarkdown(content: string): string {
  return renderToStaticMarkup(createElement(AgentChatMarkdown, { content }))
}

describe("AgentChatMarkdown", () => {
  it("no crea un enlace con un esquema de script", () => {
    const html = renderMarkdown("[abrir](javascript:alert%281%29)")

    assert.doesNotMatch(html, /<a\b/)
    assert.match(html, /abrir/)
  })

  it("no crea un enlace con una URL de datos", () => {
    const html = renderMarkdown("[abrir](data:text/html,%3Ch1%3Ex%3C/h1%3E)")

    assert.doesNotMatch(html, /<a\b/)
    assert.match(html, /abrir/)
  })

  it("abre un enlace https fuera de la app y sin referente", () => {
    const html = renderMarkdown("[ver](https://ejemplo.test/x)")

    assert.match(html, /<a\b[^>]*href="https:\/\/ejemplo\.test\/x"/)
    assert.match(html, /target="_blank"/)
    assert.match(html, /rel="noreferrer"/)
  })

  it("pinta mailto como enlace sin abrir otra pestaña", () => {
    const html = renderMarkdown("[escribir](mailto:alguien@ejemplo.test)")

    assert.match(html, /href="mailto:alguien@ejemplo\.test"/)
    assert.doesNotMatch(html, /target=/)
  })

  it("pinta negrita y código en línea sin romper el texto", () => {
    const html = renderMarkdown("Gastaste **RD$1,250** en `Netflix`.")

    assert.match(html, /<strong>RD\$1,250<\/strong>/)
    assert.match(html, /<code[^>]*>Netflix<\/code>/)
    assert.match(html, /Gastaste /)
  })

  it("convierte los títulos en encabezados de dos niveles", () => {
    const html = renderMarkdown("# Resumen\n## Del mes\n### Detalle\n#### Nota")

    assert.match(html, /<h3[^>]*><span>Resumen<\/span><\/h3>/)
    assert.match(html, /<h3[^>]*><span>Del mes<\/span><\/h3>/)
    assert.match(html, /<h4[^>]*><span>Detalle<\/span><\/h4>/)
    assert.match(html, /<h4[^>]*><span>Nota<\/span><\/h4>/)
  })

  it("navega dentro de la app con el enlace pendiente", () => {
    const html = renderMarkdown("[Ver movimientos](/finance/transactions)")

    assert.match(html, /<a\b[^>]*href="\/finance\/transactions"/)
    assert.doesNotMatch(html, /target="_blank"/)
    assert.match(html, /Ver movimientos/)
  })

  it("pinta viñetas y listas numeradas con su marca", () => {
    const html = renderMarkdown("- uno\n* dos\n1. primero")

    assert.equal(html.match(/•/g)?.length, 2)
    assert.match(html, /uno/)
    assert.match(html, /dos/)
    assert.match(html, /<span[^>]*>1\.<\/span>/)
  })

  it("deja un respiro en la línea vacía", () => {
    const html = renderMarkdown("arriba\n\nabajo")

    assert.match(html, /class="h-2"/)
  })

  it("pinta una tabla sin la fila de separación", () => {
    const html = renderMarkdown(
      "| Mes | Total |\n| --- | --- |\n| oct | 1,250 |"
    )

    assert.match(html, /<table/)
    assert.match(html, /<th[^>]*>[\s\S]*Mes/)
    assert.match(html, /<td[^>]*><span[^>]*><span>1,250<\/span>/)
    assert.doesNotMatch(html, /---/)
  })

  it("completa las celdas que faltan sin romper la tabla", () => {
    const html = renderMarkdown("| Mes |\n| --- |\n| oct | 1,250 |\n| nov |")

    assert.match(html, /<table/)
    assert.equal(html.match(/<th\b/g)?.length, 2)
    assert.equal(html.match(/<td\b/g)?.length, 4)
    assert.match(html, /1,250/)
    assert.match(html, /nov/)
  })

  it("trata como texto la fila que abre con barra y no cierra", () => {
    const html = renderMarkdown("| mes | total")

    assert.doesNotMatch(html, /<table/)
    assert.match(html, /\| mes \| total/)
  })

  it("usa el contraste del mensaje propio cuando la variante es del usuario", () => {
    const html = renderToStaticMarkup(
      createElement(AgentChatMarkdown, {
        content: "| Mes |\n| --- |\n| oct |",
        variant: "user",
      })
    )

    assert.match(html, /text-primary-foreground/)
    assert.match(html, /bg-primary-foreground\/10/)
  })
})

describe("AgentChatMarkdown con glosario", () => {
  it("resalta la primera aparición de un término y deja el resto igual", () => {
    const html = renderMarkdown("Tu saldo bajó. El saldo sigue ahí.")

    assert.equal(html.match(/data-slot="glossary-term"/g)?.length, 1)
    assert.match(html, /<button[^>]*aria-label="Qué significa Saldo"/)
    assert.match(html, /El saldo sigue ahí\./)
  })

  it("reconoce el término con mayúsculas y sin tildes", () => {
    const html = renderMarkdown("La CATEGORIA del gasto.")

    assert.match(html, /aria-label="Qué significa Categoría"/)
    assert.match(html, /CATEGORIA/)
  })

  it("no resalta dentro de código, enlaces ni montos", () => {
    const html = renderMarkdown(
      "Con `saldo` y [saldo](/finance) y RD$1,250saldo."
    )

    assert.doesNotMatch(html, /data-slot="glossary-term"/)
  })

  it("no resalta en el mensaje del usuario", () => {
    const html = renderToStaticMarkup(
      createElement(AgentChatMarkdown, {
        content: "Mi saldo no cuadra.",
        variant: "user",
      })
    )

    assert.doesNotMatch(html, /data-slot="glossary-term"/)
    assert.match(html, /Mi saldo no cuadra\./)
  })
})
