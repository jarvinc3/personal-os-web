import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { HelpFaqList } from "@/src/modules/help/components/faq-list"
import { HelpPage } from "@/src/modules/help/components/layout/help-page"
import type { HelpFaqGroup } from "@/src/modules/help/types/help.types"

const GROUP: HelpFaqGroup = {
  id: "primeros-pasos",
  title: "Primeros pasos",
  questions: [
    {
      id: "como-registro-un-gasto",
      question: "¿Cómo registro un gasto?",
      answer: "Abre Movimientos y toca el botón de agregar.",
    },
    {
      id: "como-cambio-la-moneda",
      question: "¿Cómo cambio la moneda?",
      answer: "Ve a Ajustes y elige Monedas.",
    },
  ],
}

describe("HelpFaqList", () => {
  it("agrupa las preguntas con su título", () => {
    const html = renderToStaticMarkup(
      createElement(HelpFaqList, { group: GROUP })
    )

    assert.match(html, /Primeros pasos/)
    for (const question of GROUP.questions) {
      assert.match(html, new RegExp(question.question.replace("¿", "")))
    }
  })
})

describe("HelpPage", () => {
  it("envuelve el contenido en la columna de la ayuda", () => {
    const html = renderToStaticMarkup(
      createElement(HelpPage, null, createElement("p", null, "Contenido"))
    )

    assert.match(html, /max-w-2xl/)
    assert.match(html, /Contenido/)
  })
})
