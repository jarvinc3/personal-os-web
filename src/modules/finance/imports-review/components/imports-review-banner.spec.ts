import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ApiError } from "@/src/config/api-client.utils"
import { ImportsReviewBanner } from "@/src/modules/finance/imports-review/components/imports-review-banner"
import { FINANCE_IMPORTS_REVIEW_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"
import type { ImportReviewItem } from "@/src/modules/finance/shared/types/entities.types"

function reviewItem(id: string): ImportReviewItem {
  return {
    id,
    signalId: `signal-${id}`,
    sourceEmailMessageId: `message-${id}`,
    reviewReason: "NO_LEDGER_TARGET",
    createdAt: "2026-11-10T14:31:00.000Z",
    updatedAt: "2026-11-10T14:31:00.000Z",
    candidate: {
      amount: 1250,
      currency: "DOP",
      transactionDate: "2026-11-10T14:30:00.000Z",
      suggestedTransactionDate: null,
      merchant: "Supermercado Ejemplo",
      bankReference: "REF-8891",
      movementClass: "PURCHASE",
      last4: "4821",
      accountNumberLast4: null,
    },
  }
}

function renderBanner({
  isEnabled,
  items,
}: {
  isEnabled: boolean
  items?: readonly ImportReviewItem[]
}): string {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  if (items) {
    queryClient.setQueryData(FINANCE_IMPORTS_REVIEW_QUERY_KEY, items)
  }
  return renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(ImportsReviewBanner, { isEnabled })
    )
  )
}

async function renderBannerWithError(error: unknown): Promise<string> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  await assert.rejects(
    queryClient.fetchQuery({
      queryKey: FINANCE_IMPORTS_REVIEW_QUERY_KEY,
      queryFn: async () => {
        throw error
      },
    })
  )
  return renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(ImportsReviewBanner, { isEnabled: true })
    )
  )
}

describe("ImportsReviewBanner", () => {
  it("anuncia un pendiente en singular y enlaza a la revisión", () => {
    const html = renderBanner({
      isEnabled: true,
      items: [reviewItem("import-1")],
    })

    assert.match(html, /Tienes 1 movimiento por revisar/)
    assert.match(html, /href="\/finance\/imports\/review"/)
  })

  it("anuncia varios pendientes en plural con el número de la cola", () => {
    const html = renderBanner({
      isEnabled: true,
      items: [
        reviewItem("import-1"),
        reviewItem("import-2"),
        reviewItem("import-3"),
      ],
    })

    assert.match(html, /Tienes 3 movimientos por revisar/)
  })

  it("se oculta cuando la cola está vacía", () => {
    const html = renderBanner({ isEnabled: true, items: [] })

    assert.equal(html, "")
  })

  it("se oculta si Finanzas está apagado", () => {
    const html = renderBanner({
      isEnabled: false,
      items: [reviewItem("import-1")],
    })

    assert.equal(html, "")
  })

  it("se oculta cuando el endpoint no está disponible", async () => {
    const notFound = await renderBannerWithError(new ApiError(404, "Not Found"))

    assert.equal(notFound, "")
  })

  it("se oculta cuando la consulta falla por otro motivo", async () => {
    const serverError = await renderBannerWithError(
      new ApiError(500, "Server Error")
    )

    assert.equal(serverError, "")
  })
})
