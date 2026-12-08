import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AgentChatComposer } from "@/src/modules/intelligence/components/agent/chat/agent-chat-composer"

type ComposerProps = Parameters<typeof AgentChatComposer>[0]

function renderComposer(props: Partial<ComposerProps> = {}): string {
  return renderToStaticMarkup(
    createElement(AgentChatComposer, {
      value: "¿Cómo voy con Alimentación?",
      onChange: () => {},
      onSend: () => {},
      pending: false,
      variant: "panel",
      ...props,
    })
  )
}

/** La etiqueta del botón que envía; la clase trae `disabled:` y no sirve. */
function submitButton(html: string): string {
  const tag = html.match(/<button[^>]*>(?=.*?)/)?.[0] ?? ""
  const sendTag = [...html.matchAll(/<button[^>]*>/g)]
    .map(([match]) => match)
    .find((match) =>
      /aria-label="(Enviar mensaje|Esperando la respuesta)"/.test(match)
    )

  assert.ok(sendTag, `Esperaba el botón de enviar en ${tag}`)
  return sendTag
}

describe("AgentChatComposer", () => {
  it("pinta el mensaje con su etiqueta accesible y el botón de enviar", () => {
    const html = renderComposer()

    assert.match(html, /aria-label="Mensaje para el agente"/)
    assert.match(html, /¿Cómo voy con Alimentación\?/)
    assert.doesNotMatch(submitButton(html), /disabled=""/)
  })

  it("no deja enviar un mensaje vacío", () => {
    const html = renderComposer({ value: "   " })

    assert.match(submitButton(html), /disabled=""/)
    assert.match(html, /opacity-40/)
  })

  it("anuncia que el agente sigue respondiendo", () => {
    const html = renderComposer({ pending: true })

    assert.match(submitButton(html), /disabled=""/)
  })

  it("respeta el relleno de cada variante del chat", () => {
    assert.match(renderComposer({ variant: "panel" }), /px-4 pb-4/)
    assert.doesNotMatch(renderComposer({ variant: "dock" }), /px-4 pb-4/)
  })
})
