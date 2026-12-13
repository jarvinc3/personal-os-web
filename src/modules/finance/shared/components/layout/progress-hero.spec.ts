import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import {
  DetailHeader,
  FinanceProgressHero,
} from "@/src/modules/finance/shared/components/layout/progress-hero"

const LIGHT_ACCENT = "#22C55E"
const DARK_ACCENT = "#1B4332"

function renderHero(input: { accent: string; progress: number }): string {
  return renderToStaticMarkup(
    createElement(FinanceProgressHero, {
      accent: input.accent,
      media: createElement("span", null, "M"),
      title: "Presupuesto de comida",
      subtitle: "Mensual · 1 dic – 31 dic",
      metricLabel: "Gastado",
      metricValue: "RD$ 1,000",
      progress: input.progress,
      progressLabel: "Gastado del presupuesto",
      startCaption: "50 % del tope",
      endCaption: "Tope RD$ 2,000",
      footnote: "Quedan RD$ 1,000",
    })
  )
}

describe("FinanceProgressHero", () => {
  it("anuncia la barra con su nombre y su porcentaje", () => {
    const markup = renderHero({ accent: DARK_ACCENT, progress: 50 })

    assert.match(markup, /role="group"/)
    assert.match(markup, /aria-label="Gastado del presupuesto"/)
    assert.match(markup, /aria-label="Gastado del presupuesto: 50, 50%"/)
  })

  it("limita el valor anunciado a 0–100", () => {
    assert.match(
      renderHero({ accent: DARK_ACCENT, progress: 140 }),
      /aria-label="Gastado del presupuesto: 100, 100%"/
    )
    assert.match(
      renderHero({ accent: DARK_ACCENT, progress: -20 }),
      /aria-label="Gastado del presupuesto: 0, 0%"/
    )
  })

  it("sobre un acento claro cambia el texto blanco por negro", () => {
    const light = renderHero({ accent: LIGHT_ACCENT, progress: 50 })
    const dark = renderHero({ accent: DARK_ACCENT, progress: 50 })

    assert.match(light, /tracking-wide uppercase text-black/)
    assert.doesNotMatch(light, /text-white\/70/)
    assert.match(dark, /text-white\/70/)
    assert.doesNotMatch(dark, /text-black/)
  })

  it("pinta una barra con nombre por cada moneda", () => {
    const markup = renderToStaticMarkup(
      createElement(FinanceProgressHero, {
        accent: DARK_ACCENT,
        media: createElement("span", null, "M"),
        title: "Cobros compartidos",
        metricLabel: "Total pendiente",
        metricValue: "RD$ 500",
        progressRows: [
          {
            key: "DOP",
            progress: 25,
            label: "Cobrado en DOP",
            startCaption: "RD$ 100",
            endCaption: "RD$ 400",
          },
          {
            key: "USD",
            progress: 60,
            label: "Cobrado en USD",
            startCaption: "US$ 60",
            endCaption: "US$ 100",
          },
        ],
      })
    )

    assert.equal(markup.match(/role="group"/g)?.length, 2)
    assert.match(markup, /aria-label="Cobrado en DOP"/)
    assert.match(markup, /aria-label="Cobrado en USD"/)
    assert.match(markup, /aria-label="Cobrado en DOP: 25, 25%"/)
    assert.match(markup, /aria-label="Cobrado en USD: 60, 60%"/)
  })
})

describe("DetailHeader", () => {
  function renderDetailHeader(onLightSurface?: boolean): string {
    return renderToStaticMarkup(
      createElement(DetailHeader, {
        media: createElement("span", null, "M"),
        title: "Ahorros viaje",
        subtitle: "Ahorros · DOP",
        onLightSurface,
      })
    )
  }

  it("por defecto pinta el título y el subtítulo en blanco", () => {
    const markup = renderDetailHeader()

    assert.match(markup, /<h1[^>]*text-white/)
    assert.match(markup, /text-white\/70/)
    assert.doesNotMatch(markup, /text-black/)
  })

  it("sobre un acento claro cambia a negro sin mezclar blanco", () => {
    const markup = renderDetailHeader(true)

    assert.match(markup, /<h1[^>]*text-black/)
    assert.match(markup, /<p[^>]*text-black/)
    assert.doesNotMatch(markup, /text-white/)
  })
})
