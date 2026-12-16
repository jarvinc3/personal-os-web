import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import type {
  AgentActionLike,
  AgentActionView,
} from "@/src/modules/intelligence/types/agent-chat.types"
import { readAgentActionView } from "@/src/modules/intelligence/lib/agent/agent-actions"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { useAppStore } from "@/src/shared/store/app-store"

type ActionCardComponent =
  (typeof import("@/src/modules/intelligence/components/agent/chat/action-card/agent-action-card"))["AgentActionCard"]

type FetchStub = (
  input: RequestInfo | URL,
  init?: RequestInit
) => Response | Promise<Response>

const CONFIRM_PATH = /\/intelligence\/actions\/action-1\/confirm$/
const CANCEL_PATH = /\/intelligence\/actions\/action-1\/cancel$/
const IRREVERSIBLE =
  "Esta acción no se puede deshacer, así que no habrá botón para revertirla."
const EXPORT_OFFER =
  "Puedes exportar tus datos de IA y correo antes de borrarlos desde Ajustes → Inteligencia → Exportar. La exportación es opcional: si no la pides, el borrado sigue igual."

/** Propuesta destructiva tal como la publica el back, fuera del contrato. */
const ACTION: AgentActionLike = {
  id: "action-1",
  actionType: "ai_knowledge_delete",
  targetModule: "intelligence",
  policy: "CONFIRM_REQUIRED",
  status: "PENDING",
  payload: {},
  preview: {
    summary: "Se borran 3 conversaciones y 12 mensajes del agente",
    total: 15,
    examples: [
      { label: "Chat de diciembre", detail: "2026-12-02" },
      { label: "Chat de noviembre" },
    ],
    warnings: [IRREVERSIBLE, EXPORT_OFFER],
  },
}

/** Una propuesta de Finanzas irreversible: misma tarjeta, entero del módulo. */
const FINANCE_ACTION: AgentActionLike = {
  ...ACTION,
  actionType: "finance_transaction_delete",
  targetModule: "finance",
  preview: {
    summary: "Se borra el movimiento del 2 de diciembre",
    total: 1,
    examples: [{ label: "Supermercado Nacional", detail: "DOP 1,200.00" }],
    warnings: [IRREVERSIBLE],
  },
}

/** Vista previa nueva que devuelve el back cuando los números cambiaron. */
const CHANGED_PREVIEW = {
  summary: "Se borran 4 conversaciones y 18 mensajes del agente",
  total: 22,
  examples: [{ label: "Chat de diciembre", detail: "2026-12-02" }],
  warnings: [IRREVERSIBLE, EXPORT_OFFER],
}

/** La propuesta de presupuesto de siempre: no lleva vista previa. */
const BUDGET_ACTION: AgentActionLike = {
  id: "action-1",
  actionType: "finance_budget_update_limit",
  policy: "CONFIRM_REQUIRED",
  status: "PENDING",
  payload: {
    budgetId: "budget-1",
    categoryName: "Alimentación",
    currency: "DOP",
    spentAmount: "7605.00",
    currentLimit: "6500.00",
    proposedLimit: "8000.00",
    reason: "Con 8000.00 quedarías en un 95 % y saldrías de la alerta.",
  },
}

let dom: Awaited<ReturnType<typeof installTestDom>>
let AgentActionCard: ActionCardComponent
let actionView: AgentActionView
let queryClient: QueryClient
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify({ data: body }), {
    status,
    headers: { "Content-Type": "application/json" },
  })
}

/** La tarjeta de presupuesto de siempre, para comprobar que no cambió. */
function readBudgetView(): AgentActionView {
  const view = readAgentActionView(BUDGET_ACTION)
  assert.ok(view)
  return view
}

/** Propuesta de Finanzas, con el icono y el título de su módulo. */
function readFinanceView(): AgentActionView {
  const view = readAgentActionView(FINANCE_ACTION)
  assert.ok(view)
  return view
}

function buttonByText(label: string): HTMLButtonElement | null {
  const buttons = Array.from(
    dom.container.querySelectorAll<HTMLButtonElement>("button")
  )

  return buttons.find((button) => button.textContent?.trim() === label) ?? null
}

/** Un `Button` con `render={<Link />}` se pinta como enlace, no como botón. */
function linkByText(label: string): HTMLAnchorElement | null {
  const links = Array.from(dom.container.querySelectorAll("a"))

  return links.find((link) => link.textContent?.trim() === label) ?? null
}

async function click(element: HTMLElement | null) {
  await act(async () => {
    element?.click()
  })
}

async function mountCard(action: AgentActionView, serve: FetchStub) {
  globalThis.fetch = serve as typeof fetch
  // Cada prueba monta la tarjeta desde cero: su estado de decisión no se hereda.
  await dom.render(null)
  await dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(AgentActionCard, { action })
    )
  )
}

/** Confirma la propuesta y devuelve lo que el back respondió. */
async function confirmWith(outcome: string, preview: unknown) {
  await mountCard(actionView, async (input) => {
    const url = String(input)
    if (CONFIRM_PATH.test(url)) {
      return jsonResponse({
        outcome,
        action: { ...ACTION, preview },
      })
    }
    return new Response(null, { status: 500 })
  })

  await dom.waitForScreen(() => assert.ok(buttonByText("Aplicar")))
  await click(buttonByText("Aplicar"))
}

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  useAppStore.setState({
    session: { token: "token-1", userId: "user-1", expiresAt: 0 },
  })
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
  // Base UI decide al cargar si hay navegador: el módulo entra tras el DOM.
  ;({ AgentActionCard } =
    await import("@/src/modules/intelligence/components/agent/chat/action-card/agent-action-card"))
  const view = readAgentActionView(ACTION)
  assert.ok(view)
  actionView = view
})

after(async () => {
  await supabase.auth.dispose()
  await dom?.cleanup()
  queryClient.clear()
  globalThis.fetch = originalFetch
  useAppStore.setState({ session: null })
})

describe("AgentActionCard con vista previa", () => {
  it("muestra el resumen, los ejemplos y los dos botones", async () => {
    await mountCard(actionView, async () => new Response(null, { status: 500 }))

    await dom.waitForScreen(() => {
      const text = dom.container.textContent ?? ""
      assert.match(text, /Inteligencia/)
      assert.match(text, /Requiere tu confirmación/)
      assert.match(text, /Se borran 3 conversaciones y 12 mensajes/)
      assert.match(text, /Chat de diciembre/)
      assert.match(text, /2026-12-02/)
      assert.ok(buttonByText("Aplicar"))
      assert.ok(buttonByText("Descartar propuesta"))
    })
  })

  it("no repite el total aparte: el resumen ya lo dice", async () => {
    await mountCard(actionView, async () => new Response(null, { status: 500 }))

    await dom.waitForScreen(() => {
      assert.doesNotMatch(dom.container.textContent ?? "", /Afecta a 15/)
    })
  })

  it("ofrece exportar el conocimiento antes de borrarlo", async () => {
    await mountCard(actionView, async () => new Response(null, { status: 500 }))

    await dom.waitForScreen(() => {
      const exportLink = linkByText("Exportar conocimiento")

      assert.ok(exportLink)
      assert.equal(exportLink.getAttribute("href"), "/intelligence/knowledge")
    })
  })

  it("lleva el icono y el título del módulo de la acción", async () => {
    await mountCard(
      readFinanceView(),
      async () => new Response(null, { status: 500 })
    )

    await dom.waitForScreen(() => {
      const text = dom.container.textContent ?? ""
      assert.match(text, /Finanzas/)
      assert.match(text, /Se borra el movimiento del 2 de diciembre/)
      assert.equal(linkByText("Exportar conocimiento"), null)
    })
  })

  it("no pinta avisos ni ejemplos cuando la vista previa no los trae", async () => {
    const view = readAgentActionView({
      ...ACTION,
      targetModule: null,
      preview: {
        summary: "Se borran 3 conversaciones",
        total: 3,
        examples: [],
        warnings: [],
      },
    })
    assert.ok(view)
    await mountCard(view, async () => new Response(null, { status: 500 }))

    await dom.waitForScreen(() => {
      const text = dom.container.textContent ?? ""
      assert.match(text, /Se borran 3 conversaciones/)
      assert.match(text, /General/)
      assert.equal(dom.container.querySelector("[data-slot=alert]"), null)
    })
  })

  it("una propuesta que ya llega fallida se ve cerrada y sin botones", async () => {
    const view = readAgentActionView({
      ...ACTION,
      status: "FAILED",
      outcome: "FAILED",
    })
    assert.ok(view)
    await mountCard(view, async () => new Response(null, { status: 500 }))

    await dom.waitForScreen(() => {
      assert.match(
        dom.container.textContent ?? "",
        /La propuesta falló y ya no se puede aplicar\./
      )
      assert.equal(buttonByText("Aplicar"), null)
    })
  })

  it("avisa que la propuesta se está aplicando mientras el back la reclama", async () => {
    const view = readAgentActionView({
      ...ACTION,
      status: "RUNNING",
      outcome: "ALREADY_CLAIMED",
    })
    assert.ok(view)
    await mountCard(view, async () => new Response(null, { status: 500 }))

    await dom.waitForScreen(() => {
      assert.match(
        dom.container.textContent ?? "",
        /La propuesta se está aplicando/
      )
      assert.equal(buttonByText("Aplicar"), null)
    })
  })

  it("pinta el correo del que salió la propuesta", async () => {
    const view = readAgentActionView({
      ...ACTION,
      source: {
        subject: "Cargo en tu tarjeta",
        sender: "alertas@banco.test",
        receivedAt: "2026-12-02T13:00:00.000Z",
        link: "https://web.test/intelligence?sheet=intelligence-message&sheetId=email-1",
      },
    })
    assert.ok(view)
    await mountCard(view, async () => new Response(null, { status: 500 }))

    await dom.waitForScreen(() => {
      assert.match(dom.container.textContent ?? "", /Cargo en tu tarjeta/)
      assert.ok(
        dom.container.querySelector(
          'a[href="/intelligence?sheet=intelligence-message&sheetId=email-1"]'
        )
      )
    })
  })

  it("avisa cuando el correo de origen ya no está", async () => {
    const view = readAgentActionView({
      ...ACTION,
      source: { subject: null, sender: null, receivedAt: null, link: null },
    })
    assert.ok(view)
    await mountCard(view, async () => new Response(null, { status: 500 }))

    await dom.waitForScreen(() => {
      assert.match(
        dom.container.textContent ?? "",
        /El correo de origen ya no está disponible/
      )
      assert.ok(buttonByText("Aplicar"))
    })
  })

  it("explica el 409 y deja reintentar cuando la propuesta ya no está pendiente", async () => {
    await mountCard(actionView, async (input) => {
      if (CONFIRM_PATH.test(String(input))) {
        return jsonResponse({ message: "La acción está FAILED" }, 409)
      }
      return new Response(null, { status: 500 })
    })

    await dom.waitForScreen(() => assert.ok(buttonByText("Aplicar")))
    await click(buttonByText("Aplicar"))

    await dom.waitForScreen(() => {
      assert.match(
        dom.container.textContent ?? "",
        /La propuesta ya no está pendiente\. Recarga la conversación\./
      )
      assert.ok(buttonByText("Aplicar"))
      assert.ok(buttonByText("Descartar propuesta"))
    })
  })

  it("explica el fallo de descartar sin perder la propuesta", async () => {
    await mountCard(actionView, async (input) => {
      if (CANCEL_PATH.test(String(input))) {
        return jsonResponse({ message: "La acción está RUNNING" }, 409)
      }
      return new Response(null, { status: 500 })
    })

    await dom.waitForScreen(() =>
      assert.ok(buttonByText("Descartar propuesta"))
    )
    await click(buttonByText("Descartar propuesta"))

    await dom.waitForScreen(() => {
      assert.match(
        dom.container.textContent ?? "",
        /La propuesta ya no está pendiente\. Recarga la conversación\./
      )
      assert.ok(buttonByText("Descartar propuesta"))
    })
  })

  it("lee el aviso de irreversible y la oferta de exportar antes de los botones", async () => {
    await mountCard(actionView, async () => new Response(null, { status: 500 }))

    await dom.waitForScreen(() => {
      const text = dom.container.textContent ?? ""
      assert.ok(text.indexOf(IRREVERSIBLE) < text.indexOf(EXPORT_OFFER))
      assert.ok(text.indexOf(EXPORT_OFFER) < text.indexOf("Aplicar"))
    })
  })

  it("sigue pendiente con la vista previa nueva cuando el back responde PREVIEW_CHANGED", async () => {
    await confirmWith("PREVIEW_CHANGED", CHANGED_PREVIEW)

    await dom.waitForScreen(() => {
      const text = dom.container.textContent ?? ""
      assert.match(text, /Se borran 4 conversaciones y 18 mensajes/)
      assert.match(text, /Cambió lo que afecta esta propuesta/)
      assert.ok(buttonByText("Aplicar"))
      assert.ok(buttonByText("Descartar propuesta"))
    })
  })

  it("muestra que falló y no ofrece aplicarla otra vez cuando el back responde FAILED", async () => {
    await confirmWith("FAILED", null)

    await dom.waitForScreen(() => {
      assert.match(
        dom.container.textContent ?? "",
        /La propuesta falló y ya no se puede aplicar\./
      )
      assert.equal(buttonByText("Aplicar"), null)
      assert.equal(buttonByText("Reintentar"), null)
    })
  })

  it("pasa a aplicada cuando el back responde EXECUTED", async () => {
    await confirmWith("EXECUTED", ACTION.preview)

    await dom.waitForScreen(() => {
      assert.match(dom.container.textContent ?? "", /La propuesta se aplicó\./)
      assert.equal(buttonByText("Aplicar"), null)
    })
  })

  it("descarta la propuesta con la ruta de siempre", async () => {
    const requested: string[] = []
    await mountCard(actionView, async (input) => {
      const url = String(input)
      requested.push(url)
      if (CANCEL_PATH.test(url)) {
        return jsonResponse({ outcome: "CANCELLED", action: ACTION })
      }
      return new Response(null, { status: 500 })
    })

    await dom.waitForScreen(() =>
      assert.ok(buttonByText("Descartar propuesta"))
    )
    await click(buttonByText("Descartar propuesta"))

    await dom.waitForScreen(() => {
      assert.match(
        dom.container.textContent ?? "",
        /Propuesta descartada\. No se aplicó nada\./
      )
      assert.equal(buttonByText("Descartar propuesta"), null)
    })
    // La tarjeta pide el perfil al montar y ese pedido puede llegar antes: la
    // prueba mira que se descarte por la ruta de siempre, no el orden.
    assert.ok(
      requested.some((url) => CANCEL_PATH.test(url)),
      `no se pidió descartar la propuesta: ${requested.join(", ")}`
    )
  })
})

describe("AgentActionCard de presupuesto", () => {
  it("sigue pintando el tope, sin la vista previa", async () => {
    const view = readBudgetView()
    await mountCard(view, async () => new Response(null, { status: 500 }))

    await dom.waitForScreen(() => {
      const text = dom.container.textContent ?? ""
      assert.match(text, /Presupuesto Alimentación/)
      assert.match(text, /Propuesta del agente/)
      assert.match(text, /Gastado/)
      assert.match(text, /Tope actual → nuevo/)
      assert.doesNotMatch(text, /Requiere tu confirmación/)
      assert.ok(buttonByText("Aplicar"))
    })
  })

  it("conserva el reintento de una propuesta que falló al confirmar", async () => {
    const view = readBudgetView()
    await mountCard(view, async (input) => {
      if (CONFIRM_PATH.test(String(input))) {
        return jsonResponse({ outcome: "FAILED", action: BUDGET_ACTION })
      }
      return new Response(null, { status: 500 })
    })

    await dom.waitForScreen(() => assert.ok(buttonByText("Aplicar")))
    await click(buttonByText("Aplicar"))

    await dom.waitForScreen(() => assert.ok(buttonByText("Reintentar")))
  })

  it("pinta los montos aunque el payload no declare la moneda", async () => {
    const view = readAgentActionView({
      ...BUDGET_ACTION,
      payload: { ...BUDGET_ACTION.payload, currency: undefined },
    })
    assert.ok(view)
    await mountCard(view, async () => new Response(null, { status: 500 }))

    await dom.waitForScreen(() => {
      assert.match(dom.container.textContent ?? "", /Gastado/)
      assert.ok(buttonByText("Aplicar"))
    })
  })

  it("no inventa un avance cuando la propuesta no trae montos", async () => {
    const view = readAgentActionView({ ...BUDGET_ACTION, payload: {} })
    assert.ok(view)
    await mountCard(view, async () => new Response(null, { status: 500 }))

    await dom.waitForScreen(() => {
      assert.ok(
        dom.container.querySelector('[aria-label="Sin datos de avance"]')
      )
    })
  })
})

describe("AgentActionCard irreversible sin vista previa", () => {
  it("muestra el aviso antes de confirmar y conserva los botones", async () => {
    const view = readAgentActionView({
      ...ACTION,
      actionType: "finance_loan_pay_installment",
      targetModule: "finance",
      preview: null,
      payload: { loanId: "loan-1", amount: "8500.00" },
    })
    assert.ok(view)
    await mountCard(view, async () => new Response(null, { status: 500 }))

    await dom.waitForScreen(() => {
      const text = dom.container.textContent ?? ""
      assert.match(text, /Finanzas/)
      assert.match(text, /Requiere tu confirmación/)
      assert.ok(text.indexOf(IRREVERSIBLE) < text.indexOf("Aplicar"))
      assert.ok(buttonByText("Aplicar"))
      assert.ok(buttonByText("Descartar propuesta"))
      assert.equal(linkByText("Exportar conocimiento"), null)
    })
  })
})
