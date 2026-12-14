import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { ArrowDownLeftIcon, ClockIcon, ScaleIcon } from "lucide-react"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { FinanceHeroShortcut } from "@/src/modules/finance/shared/components/layout/finance-hero-shortcut"

describe("FinanceHeroShortcut", () => {
  it("un botón con contador pinta el número con el tono de peligro", () => {
    const markup = renderToStaticMarkup(
      createElement(FinanceHeroShortcut, {
        icon: ScaleIcon,
        label: "Descuadres",
        tone: "danger",
        count: 3,
        onPress: () => {},
      })
    )

    assert.match(markup, /type="button"/)
    assert.match(markup, />3</)
    assert.match(markup, /bg-destructive\/20/)
    assert.match(markup, /text-destructive/)
    assert.doesNotMatch(markup, /href=/)
  })

  it("el tono de éxito pinta el icono en verde", () => {
    const markup = renderToStaticMarkup(
      createElement(FinanceHeroShortcut, {
        icon: ArrowDownLeftIcon,
        label: "Ingreso",
        tone: "success",
        onPress: () => {},
      })
    )

    assert.match(markup, /text-success/)
  })

  it("sin contador no pinta insignia", () => {
    const markup = renderToStaticMarkup(
      createElement(FinanceHeroShortcut, {
        icon: ScaleIcon,
        label: "Sin conciliar",
        tone: "warning",
        count: 0,
        onPress: () => {},
      })
    )

    assert.doesNotMatch(markup, /bg-info\/20/)
    assert.doesNotMatch(markup, />0</)
  })

  it("el punto anuncia pendientes sin número", () => {
    const markup = renderToStaticMarkup(
      createElement(FinanceHeroShortcut, {
        icon: ClockIcon,
        label: "Próximos",
        tone: "warning",
        dot: true,
        onPress: () => {},
      })
    )

    assert.match(markup, /Con pendientes/)
    assert.match(markup, /rounded-full bg-warning/)
  })
})
