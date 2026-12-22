import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import { useMerchantEditForm } from "@/src/modules/finance/merchants/hooks/use-merchant-edit-form"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

let dom: Awaited<ReturnType<typeof installTestDom>>
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch
let createdUrls: string[] = []
let revokedUrls: string[] = []

function FormProbe({ onClose }: { onClose: (closed: boolean) => void }) {
  const form = useMerchantEditForm({
    open: true,
    onOpenChange: onClose,
    merchant: null,
    kind: "ORIGIN",
    categoryPicker: "local",
  })
  return createElement(
    "div",
    null,
    createElement(
      "button",
      {
        type: "button",
        onClick: () =>
          form.setPendingLogoFile(
            new File(["x"], "logo.png", { type: "image/png" })
          ),
      },
      "Elegir logo"
    ),
    createElement(
      "button",
      { type: "button", onClick: () => form.closeAfterSave() },
      "Cerrar"
    ),
    createElement("output", { "data-test": "preview" }, form.previewLogo ?? "")
  )
}

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
  URL.createObjectURL = () => {
    const url = `blob:logo-${createdUrls.length + 1}`
    createdUrls.push(url)
    return url
  }
  URL.revokeObjectURL = (url: string) => {
    revokedUrls.push(url)
  }
})

beforeEach(async () => {
  createdUrls = []
  revokedUrls = []
  globalThis.fetch = (() =>
    Promise.resolve(
      new Response(JSON.stringify({ data: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    )) as typeof fetch
  await dom.render(null)
})

after(async () => {
  await supabase.auth.dispose()
  globalThis.fetch = originalFetch
  await dom?.cleanup()
})

describe("useMerchantEditForm", () => {
  it("crea la vista previa del logo elegido y libera el object URL al cerrar", async () => {
    const closed: boolean[] = []
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    await dom.render(
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(
          TestNextRouter,
          null,
          createElement(FormProbe, { onClose: (open) => closed.push(open) })
        )
      )
    )
    const buttons = Array.from(
      dom.container.querySelectorAll<HTMLButtonElement>("button")
    )
    const pick = buttons.find((button) => button.textContent === "Elegir logo")
    const close = buttons.find((button) => button.textContent === "Cerrar")
    assert.ok(pick)
    assert.ok(close)

    await act(async () => {
      pick.click()
    })
    assert.equal(
      dom.container.querySelector('[data-test="preview"]')?.textContent,
      "blob:logo-1"
    )
    assert.deepEqual(revokedUrls, [])

    await act(async () => {
      close.click()
    })
    assert.deepEqual(revokedUrls, ["blob:logo-1"])
    assert.deepEqual(closed, [false])
    assert.equal(
      dom.container.querySelector('[data-test="preview"]')?.textContent,
      ""
    )
  })
})
