import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { act, createElement, useEffect, useRef, type RefObject } from "react"

import {
  AGENT_CHAT_CONTEXT_PARAM,
  AGENT_CHAT_SUGGESTION_PARAM,
} from "@/src/modules/intelligence/constants/agent-chat"
import { buildAgentInvocationContext } from "@/src/modules/intelligence/lib/agent/agent-chat-context"
import { useAgentChatOpen } from "@/src/modules/intelligence/components/agent/overlay/use-agent-chat-open"
import type { AgentChatLaunchOptions } from "@/src/shared/components/agent-chat/agent-chat-launcher"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

const SHEET_KEY = "agent-chat-probe"
const SUGGESTION_ID = "suggestion-1"
const OTHER_SUGGESTION_ID = "suggestion-2"
const INITIAL_CONTEXT = buildAgentInvocationContext({
  pathname: "/finance",
  searchParams: new URLSearchParams(),
})

type OpenSlot = "open" | "open-suggestion" | "open-other-suggestion"

type OpenControl = {
  slot: OpenSlot
  label: string
  options: AgentChatLaunchOptions | undefined
}

const OPEN_CONTROLS = [
  { slot: "open", label: "Abrir", options: undefined },
  {
    slot: "open-suggestion",
    label: "Abrir con sugerencia",
    options: { suggestionId: SUGGESTION_ID },
  },
  {
    slot: "open-other-suggestion",
    label: "Cambiar la sugerencia",
    options: { suggestionId: OTHER_SUGGESTION_ID },
  },
] satisfies readonly OpenControl[]

/** La prueba es dueña de la memoria del foco: el hook solo la rellena. */
const lastActiveElementRef: RefObject<HTMLElement | null> = { current: null }
const lastActiveWasTriggerRef: RefObject<boolean> = { current: false }

let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
})

after(async () => {
  await dom?.cleanup()
})

function OpenProbe() {
  const overlay = useSheetParam(SHEET_KEY, { pushOver: true })
  const overlayRef = useRef(overlay)
  const currentContextRef = useRef(INITIAL_CONTEXT)

  useEffect(() => {
    overlayRef.current = overlay
  })

  const open = useAgentChatOpen({
    overlayRef,
    currentContextRef,
    lastActiveElementRef,
    lastActiveWasTriggerRef,
  })

  return createElement(
    "div",
    null,
    ...OPEN_CONTROLS.map((control) =>
      createElement(
        "button",
        {
          key: control.slot,
          type: "button",
          "data-slot": control.slot,
          onClick: () => open(control.options),
        },
        control.label
      )
    ),
    overlay.open ? "abierto" : "cerrado"
  )
}

async function renderProbe(navigations: string[]): Promise<void> {
  // El router de prueba guarda la ruta en estado: desmontar lo deja en la raíz.
  await dom.render(null)
  await dom.render(
    createElement(
      TestNextRouter,
      { onNavigate: (url: string) => navigations.push(url) },
      createElement(OpenProbe)
    )
  )
}

/** Abrir navega: la actualización del router tiene que ir dentro de `act`. */
async function pressOpen(slot: OpenSlot): Promise<void> {
  const control = dom.container.querySelector<HTMLElement>(
    `[data-slot="${slot}"]`
  )
  assert.ok(control, `falta el control ${slot}`)

  await act(async () => {
    control.dispatchEvent(new window.MouseEvent("click", { bubbles: true }))
  })
}

function suggestedIdOf(navigation: string | undefined): string | null {
  return sheetParams(navigation ?? "").get(AGENT_CHAT_SUGGESTION_PARAM)
}

function sheetParams(url: string): URLSearchParams {
  return new URL(url, "http://localhost").searchParams
}

describe("useAgentChatOpen", () => {
  it("abre el chat sin sugerencia y guarda el contexto de la ruta", async () => {
    const navigations: string[] = []
    await renderProbe(navigations)

    await pressOpen("open")
    await dom.waitForScreen(() => {
      assert.ok(navigations.length > 0, "la apertura no navegó")
    })

    const params = sheetParams(navigations.at(-1) ?? "")
    assert.equal(params.get("sheet"), SHEET_KEY)
    assert.equal(suggestedIdOf(navigations.at(-1)), null)
    assert.ok(params.get(AGENT_CHAT_CONTEXT_PARAM))
  })

  it("recuerda el control que abrió el chat y si era el disparador", async () => {
    lastActiveElementRef.current = null
    lastActiveWasTriggerRef.current = false

    await renderProbe([])
    await pressOpen("open")

    assert.ok(lastActiveElementRef.current instanceof window.HTMLElement)
    assert.equal(lastActiveWasTriggerRef.current, false)
  })

  it("cambia la sugerencia del chat que ya está abierto sin volver a abrirlo", async () => {
    const navigations: string[] = []
    await renderProbe(navigations)

    await pressOpen("open-suggestion")
    await dom.waitForScreen(() => {
      assert.ok(navigations.length > 0, "la apertura no navegó")
    })
    assert.equal(suggestedIdOf(navigations.at(-1)), SUGGESTION_ID)

    const opened = navigations.length
    await pressOpen("open")
    assert.equal(navigations.length, opened, "volvió a abrir el chat")

    await pressOpen("open-other-suggestion")
    assert.equal(navigations.length, opened + 1)
    assert.equal(suggestedIdOf(navigations.at(-1)), OTHER_SUGGESTION_ID)
  })
})
