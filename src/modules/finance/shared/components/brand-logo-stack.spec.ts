import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import {
  BrandLogoStack,
  cardBrandLogos,
  type BrandLogoStackItem,
} from "@/src/modules/finance/shared/components/brand-logo-stack"

const INSTITUTION: BrandLogoStackItem = {
  kind: "brand",
  name: "Banco Popular",
  logoUrl: null,
}

const NETWORK: BrandLogoStackItem = {
  kind: "network",
  network: "VISA",
  logoUrl: null,
}

function render({
  logos,
  size,
  ringClassName,
  surfaceColor,
  logoClassName,
}: {
  logos: readonly BrandLogoStackItem[]
  size?: number
  ringClassName?: string
  surfaceColor?: string | null
  logoClassName?: string
}): string {
  return renderToStaticMarkup(
    createElement(BrandLogoStack, {
      logos,
      size,
      ringClassName,
      surfaceColor,
      logoClassName,
    })
  )
}

describe("BrandLogoStack", () => {
  it("pinta los dos logos en la pila, con la institución detrás y la red encima", () => {
    const html = render({ logos: [INSTITUTION, NETWORK], size: 28 })

    assert.match(html, /data-slot="brand-logo-stack"/)
    assert.match(html, /aria-label="Banco Popular"/)
    assert.match(html, /aria-label="Visa"/)
    assert.ok(
      html.indexOf('aria-label="Banco Popular"') <
        html.indexOf('aria-label="Visa"'),
      "la institución va antes que la red en la pila"
    )
  })

  it("solapa el segundo logo con un margen negativo calculado según el tamaño", () => {
    const full = render({ logos: [INSTITUTION, NETWORK], size: 28 })
    assert.match(full, /margin-left:-7px/)
    assert.equal(full.match(/margin-left:-7px/g)?.length, 1)

    const compact = render({ logos: [INSTITUTION, NETWORK], size: 22 })
    assert.match(compact, /margin-left:-6px/)

    const row = render({ logos: [INSTITUTION, NETWORK], size: 16 })
    assert.match(row, /margin-left:-4px/)
  })

  it("separa cada logo con un anillo del color de la superficie", () => {
    const html = render({ logos: [INSTITUTION, NETWORK], size: 28 })

    assert.equal(html.match(/ring-2 ring-background/g)?.length, 2)
  })

  it("adapta el anillo al color propio de la card", () => {
    const html = render({
      logos: [INSTITUTION, NETWORK],
      size: 28,
      ringClassName: "ring-2 ring-zinc-900",
      surfaceColor: "#123456",
    })

    assert.equal(html.match(/ring-2 ring-zinc-900/g)?.length, 2)
    assert.equal(html.match(/--tw-ring-color:#123456/g)?.length, 2)
  })

  it("mantiene las iniciales de cada logo cuando falta la imagen", () => {
    const html = render({ logos: [INSTITUTION, NETWORK], size: 28 })

    assert.match(html, />BP</)
    assert.match(html, />VI</)
  })

  it("un solo logo no se solapa ni lleva anillo de pila", () => {
    const html = render({ logos: [INSTITUTION], size: 28 })

    assert.doesNotMatch(html, /margin-left:/)
    assert.doesNotMatch(html, /ring-2 ring-background/)
    assert.equal(html.match(/data-slot="avatar"/g)?.length, 1)
  })

  it("sin logos no pinta nada", () => {
    assert.equal(render({ logos: [] }), "")
  })
})

describe("cardBrandLogos", () => {
  it("arma la institución detrás y la red encima con los datos de la tarjeta", () => {
    const logos = cardBrandLogos({
      institutionName: "Banco Popular",
      institutionLogoUrl: "https://cdn.test/banco.png",
      network: "VISA",
      networkLogoUrl: "https://cdn.test/visa.png",
    })

    assert.deepEqual(logos, [
      {
        kind: "brand",
        name: "Banco Popular",
        logoUrl: "https://cdn.test/banco.png",
      },
      {
        kind: "network",
        network: "VISA",
        logoUrl: "https://cdn.test/visa.png",
      },
    ])
  })

  it("tolera la tarjeta sin red ni logos", () => {
    const logos = cardBrandLogos({
      institutionName: "Banco Popular",
      institutionLogoUrl: null,
      network: null,
      networkLogoUrl: null,
    })

    assert.deepEqual(logos[0], {
      kind: "brand",
      name: "Banco Popular",
      logoUrl: null,
    })
    assert.deepEqual(logos[1], {
      kind: "network",
      network: null,
      logoUrl: null,
    })
  })
})
