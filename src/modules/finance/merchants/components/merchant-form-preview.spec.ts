import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { MerchantFormPreview } from "@/src/modules/finance/merchants/components/merchant-form-preview"

function renderPreview(
  input: {
    name?: string
    kind?: "MERCHANT" | "ORIGIN"
    logoUrl?: string | null
    category?: {
      id: string
      name: string
      icon: string | null
      color: string | null
      parentId: null
      isSystem: boolean
      type: "EXPENSE"
      createdAt: string
    } | null
    aliases?: string[]
  } = {}
): string {
  const client = new QueryClient()
  return renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client },
      createElement(MerchantFormPreview, {
        name: input.name ?? "",
        kind: input.kind ?? "MERCHANT",
        logoUrl: input.logoUrl ?? null,
        category: input.category ?? null,
        aliases: input.aliases ?? [],
      })
    )
  )
}

describe("MerchantFormPreview", () => {
  it("usa el placeholder del tipo, la categoría con tinte y los alias", () => {
    const html = renderPreview({
      kind: "ORIGIN",
      aliases: ["Deuda Juan"],
      category: {
        id: "cat-1",
        name: "Salario",
        icon: "wallet",
        color: "#16A34A",
        parentId: null,
        isSystem: false,
        type: "EXPENSE",
        createdAt: "2026-12-01T12:00:00.000Z",
      },
    })

    assert.match(html, /Nuevo origen/)
    assert.match(html, /Salario/)
    assert.match(html, /color-mix/)
    assert.match(html, /También: Deuda Juan/)
  })

  it("muestra las iniciales como respaldo cuando no hay logo", () => {
    const html = renderPreview({ name: "Colmado" })

    assert.match(html, />CO</)
    assert.match(html, /aria-label="Colmado"/)
    assert.doesNotMatch(html, /<img/)
  })
})
