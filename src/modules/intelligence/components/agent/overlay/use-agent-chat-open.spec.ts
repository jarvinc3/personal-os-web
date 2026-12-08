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
const INITIAL_CONTEXT = buildAgentInvocationContext({
  pathname: "/finance",
  searchParams: new URLSearchParams(),
})

type FocusMemory = {
  activeElement: HTMLElement | null
  wasTrigger: boolean
}

const openCalls: Array<(options?: AgentChatLaunchOptions) => void> = []
const focusMemorySeen: FocusMemory[] = []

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
  const activeElementRef = useRef<HTMLElement | null>(null)
  const wasTriggerRef = useRef(false)

  useEffect(() => {
    overlayRef.current = overlay
  })

  openCalls.push(
    useAgentChatOpen({
      overlayRef,
      currentContextRef,
      lastActiveElementRef: activeElementRef,
      lastActiveWasTriggerRef: wasTriggerRef,
    })
  )

  useEffect(() => {
    focusMemorySeen.length = 0
    focusMemorySeen.push({
      activeElement: activeElementRef.current,
      wasTrigger: wasTriggerRef.current,
    })
  })

  return createElement("p", null, overlay.open ? "abierto" : "cerrado")
}

async function renderProbe(navigations: string[]): Promise<void> {
  openCalls.length = 0
  focusMemorySeen.length = 0

  await dom.render(
    createElement(
      TestNextRouter,
      { onNavigate: (url: string) => navigations.push(url) },
      createElement(OpenProbe)
    )
  )
}

function sheetParams(url: string): URLSearchParams {
  return new URL(url, "http://localhost").searchParams
}

/** Abrir navega: la actualización del router tiene que ir dentro de `act`. */
async function runOpen(options?: AgentChatLaunchOptions): Promise<void> {
  await act(async () => {
    openCalls.at(-1)?.(options)
  })
}

describe("useAgentChatOpen", () => {
  it("abre el chat sin sugerencia y guarda el contexto de la ruta", async () => {
    const navigations: string[] = []
    await renderProbe(navigations)

    await runOpen()
    await dom.waitForScreen(() => {
      assert.ok(navigations.length > 0, "la apertura no navegó")
    })

    const params = sheetParams(navigations.at(-1) ?? "")
    assert.equal(params.get("sheet"), SHEET_KEY)
    assert.equal(params.get(AGENT_CHAT_SUGGESTION_PARAM), null)
    assert.ok(params.get(AGENT_CHAT_CONTEXT_PARAM))
  })

  it("recuerda el control que abrió el chat y si era el disparador", async () => {
    await renderProbe([])

    await runOpen()

    const memory = focusMemorySeen.at(-1)
    assert.ok(memory?.activeElement instanceof window.HTMLElement)
    assert.equal(memory?.wasTrigger, false)
  })

  it("cambia la sugerencia del chat ya abierto sin volver a abrirlo", async () => {
    const navigations: string[] = []
    await renderProbe(navigations)

    await runOpen({ suggestionId: "suggestion-1" })
    await dom.waitForScreen(() => {
      assert.ok(navigations.length > 0, "la apertura no navegó")
    })
    assert.equal(
      sheetParams(navigations.at(-1) ?? "").get(AGENT_CHAT_SUGGESTION_PARAM),
      "suggestion-1"
    )

    const opened = navigations.length
    await runOpen()
    assert.equal(navigations.length, opened)
  })
})
