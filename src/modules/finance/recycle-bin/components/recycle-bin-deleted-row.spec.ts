import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { DeletedRecycleBinRow } from "./recycle-bin-deleted-row.tsx"
import type { FinanceDeletedRecord } from "@/src/modules/finance/shared/types/api.types"

const record: FinanceDeletedRecord = {
  type: "account",
  id: "account-1",
  label: "Ahorros",
  logoUrl: null,
  deletedAt: "2026-12-01T12:00:00.000Z",
  sizeBytes: 1024,
}

function renderRow(props: Parameters<typeof DeletedRecycleBinRow>[0]): string {
  return renderToStaticMarkup(createElement(DeletedRecycleBinRow, props))
}

describe("DeletedRecycleBinRow", () => {
  it("nombra el registro con su tipo y su fecha", () => {
    const html = renderRow({
      record,
      locale: "es-DO",
      isLast: true,
      restoreDisabled: false,
      onRestore: () => {},
    })

    assert.match(html, /Ahorros/)
    assert.match(html, /Cuenta/)
    assert.match(html, /2026/)
  })

  it("cae al tipo cuando el registro no tiene nombre", () => {
    const html = renderRow({
      record: { ...record, label: null },
      locale: "es-DO",
      isLast: false,
      restoreDisabled: false,
      onRestore: () => {},
    })

    assert.match(html, /Cuenta/)
  })

  it("usa el icono del tipo cuando no es una marca", () => {
    const html = renderRow({
      record: { ...record, type: "transaction", label: "Pago" },
      locale: "es-DO",
      isLast: true,
      restoreDisabled: false,
      onRestore: () => {},
    })

    assert.match(html, /Pago/)
    assert.match(html, /Movimiento/)
    assert.match(html, /lucide-arrow-left-right/)
  })

  it("avisa de la restauración lenta en los registros grandes", () => {
    const html = renderRow({
      record: { ...record, sizeBytes: 6 * 1024 * 1024 },
      locale: "es-DO",
      isLast: true,
      restoreDisabled: false,
      onRestore: () => {},
    })

    assert.match(html, /Muchos datos, restaurar puede tardar/)
  })
})
