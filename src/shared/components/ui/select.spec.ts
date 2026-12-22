import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { SlidersHorizontalIcon } from "lucide-react"

import {
  Select,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select"

describe("SelectTrigger", () => {
  it("pinta el icono líder requerido dentro del disparador", () => {
    const html = renderToStaticMarkup(
      createElement(
        Select,
        null,
        createElement(
          SelectTrigger,
          { icon: SlidersHorizontalIcon, "aria-label": "Tipo" },
          createElement(SelectValue, null, "Gasto")
        )
      )
    )

    assert.match(html, /pl-9/)
    assert.match(html, /data-slot="select-trigger"/)
    assert.match(html, /<svg/)
  })

  it("exige el icono en TypeScript", () => {
    // @ts-expect-error SelectTrigger requiere la prop icon
    const missingIcon = createElement(SelectTrigger, {})
    assert.ok(missingIcon)
  })
})
