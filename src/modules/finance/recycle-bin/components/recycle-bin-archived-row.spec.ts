import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ArchivedRecycleBinRow } from "./recycle-bin-archived-row.tsx"
import type { FinanceArchivedRecord } from "@/src/modules/finance/shared/types/api.types"

const record: FinanceArchivedRecord = {
  type: "card",
  id: "card-1",
  label: "Visa",
  logoUrl: null,
}

function renderRow(props: Parameters<typeof ArchivedRecycleBinRow>[0]): string {
  return renderToStaticMarkup(createElement(ArchivedRecycleBinRow, props))
}

describe("ArchivedRecycleBinRow", () => {
  it("nombra el registro y su tipo", () => {
    const html = renderRow({
      record,
      isLast: true,
      restoreDisabled: false,
      onRestore: () => {},
    })

    assert.match(html, /Visa/)
    assert.match(html, /Tarjeta/)
    assert.match(html, /Restaurar/)
  })

  it("usa el icono de la marca para una institución", () => {
    const html = renderRow({
      record: { ...record, type: "institution", label: "BHD" },
      isLast: false,
      restoreDisabled: true,
      onRestore: () => {},
    })

    assert.match(html, /BHD/)
    assert.match(html, /Institución/)
  })
})
