import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { SlidersHorizontalIcon } from "lucide-react"

import { FilterSelect } from "@/src/modules/finance/transactions/components/transactions-list/transaction-filters/filter-select"
import {
  STATUS_OPTIONS,
  TYPE_OPTIONS,
} from "@/src/modules/finance/transactions/components/transactions-list/transaction-filters/filter-options"

describe("opciones de los filtros de movimientos", () => {
  it("cada tipo y estado trae su icono representativo", () => {
    for (const option of [...TYPE_OPTIONS, ...STATUS_OPTIONS]) {
      assert.ok(option.icon, `la opción ${option.label} no tiene icono`)
    }
    assert.deepEqual(
      TYPE_OPTIONS.map((option) => option.label),
      [
        "Todos los tipos",
        "Gasto",
        "Ingreso",
        "Transferencia",
        "Reajuste",
        "Pago de tarjeta",
      ]
    )
    assert.deepEqual(
      STATUS_OPTIONS.map((option) => option.label),
      [
        "Todos los estados",
        "Pendiente",
        "Completado",
        "Rechazado",
        "Cancelado",
        "Revertido",
      ]
    )
  })

  it("el disparador del select pinta el icono líder aunque sea SSR", () => {
    const html = renderToStaticMarkup(
      createElement(FilterSelect, {
        id: "transaction-filter-type",
        label: "Tipo",
        icon: SlidersHorizontalIcon,
        value: "DEBIT",
        options: TYPE_OPTIONS,
        onChange: () => {},
      })
    )

    assert.match(html, /pl-9/)
    assert.match(html, /<svg/)
    assert.match(html, /Gasto/)
  })
})
