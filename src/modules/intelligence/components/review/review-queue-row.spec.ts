import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import type { AiReviewQueueItem } from "@/src/modules/intelligence/types/intelligence.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type ReviewQueueRowComponent =
  (typeof import("@/src/modules/intelligence/components/review/review-queue-row"))["ReviewQueueRow"]

const MESSAGE: AiReviewQueueItem = {
  id: "message-1",
  receivedAt: "2026-12-09T14:42:00.000Z",
  fromAddress: "facturacion@servicio.example.com",
  fromDomain: "servicio.example.com",
  subject: "Tu cobro mensual",
  contentFingerprint: "fingerprint-1",
  processingStatus: "PROCESSED",
  partition: "TRAIN",
  status: "PENDING",
  semanticType: "SUBSCRIPTION_BILLING",
  routes: ["FINANCE"],
  confidence: 0.87,
  verification: null,
}

let dom: Awaited<ReturnType<typeof installTestDom>>
let ReviewQueueRow: ReviewQueueRowComponent
let queryClient: QueryClient

before(async () => {
  dom = await installTestDom()
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  // Base UI decide al cargar si hay navegador: el módulo entra tras el DOM.
  ;({ ReviewQueueRow } =
    await import("@/src/modules/intelligence/components/review/review-queue-row"))
})

after(async () => {
  await dom?.cleanup()
  queryClient.clear()
})

async function mountRow() {
  const opened: string[] = []
  const reviewed: string[] = []

  await dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(ReviewQueueRow, {
        message: MESSAGE,
        onOpenMessage: (messageId: string) => opened.push(messageId),
        onReview: () => reviewed.push("review"),
      })
    )
  )

  return { opened, reviewed }
}

function buttonByText(label: string): HTMLButtonElement | null {
  const buttons = Array.from(
    dom.container.querySelectorAll<HTMLButtonElement>("button")
  )

  return buttons.find((button) => button.textContent?.trim() === label) ?? null
}

describe("ReviewQueueRow", () => {
  it("no anida un botón dentro de otro", async () => {
    await mountRow()

    assert.equal(dom.container.querySelector("button button"), null)
    assert.equal(dom.container.querySelectorAll("button").length, 2)
  })

  it("abre el detalle del mensaje al pulsar la fila", async () => {
    const { opened, reviewed } = await mountRow()

    await act(async () => {
      dom.container.querySelector<HTMLButtonElement>("button")?.click()
    })

    assert.deepEqual(opened, [MESSAGE.id])
    assert.deepEqual(reviewed, [])
  })

  it("abre la revisión desde su propio botón", async () => {
    const { opened, reviewed } = await mountRow()

    await act(async () => {
      buttonByText("Revisar")?.click()
    })

    assert.deepEqual(reviewed, ["review"])
    assert.deepEqual(opened, [])
  })
})
