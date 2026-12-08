import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import type { EmailUsageBank, EmailUsageType } from "@/src/modules/intelligence"

import { UsageBreakdowns } from "./usage-breakdowns.tsx"

const BANK: EmailUsageBank = {
  bank: "Popular",
  calls: 3,
  inputTokens: 900,
  outputTokens: 300,
  costUsd: 0.04,
}

const SINGLE_CALL_TYPE: EmailUsageType = {
  type: "receipt",
  calls: 1,
  inputTokens: 400,
  outputTokens: 100,
  costUsd: 0.01,
}

function render(props: {
  byBank: EmailUsageBank[]
  byType: EmailUsageType[]
}): string {
  return renderToStaticMarkup(
    createElement(UsageBreakdowns, { ...props, locale: "es-DO" })
  )
}

describe("UsageBreakdowns", () => {
  it("no pinta nada cuando no hay desglose que mostrar", () => {
    assert.equal(render({ byBank: [], byType: [] }), "")
  })

  it("pinta los remitentes y cuenta las llamadas en plural", () => {
    const html = render({ byBank: [BANK], byType: [] })

    assert.match(html, /Por remitente/)
    assert.match(html, /Popular/)
    assert.match(html, /3 llamadas/)
    assert.doesNotMatch(html, /Por tipo de clasificación/)
  })

  it("pinta los tipos y dice «1 llamada» cuando es una sola", () => {
    const html = render({ byBank: [], byType: [SINGLE_CALL_TYPE] })

    assert.match(html, /Por tipo de clasificación/)
    assert.match(html, /1 llamada</)
    assert.doesNotMatch(html, /Por remitente/)
  })
})
