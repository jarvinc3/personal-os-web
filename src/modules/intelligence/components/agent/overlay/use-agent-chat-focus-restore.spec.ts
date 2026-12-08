import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement, type RefObject } from "react"

import { useAgentChatFocusRestore } from "@/src/modules/intelligence/components/agent/overlay/use-agent-chat-focus-restore"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

const lastActiveElementRef: RefObject<HTMLElement | null> = { current: null }
const lastActiveWasTriggerRef: RefObject<boolean> = { current: false }

let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
})

after(async () => {
  await dom?.cleanup()
})

function FocusRestoreProbe({ isOpen }: { isOpen: boolean }) {
  useAgentChatFocusRestore({
    isOpen,
    lastActiveElementRef,
    lastActiveWasTriggerRef,
  })

  return createElement("p", null, isOpen ? "abierto" : "cerrado")
}

describe("useAgentChatFocusRestore", () => {
  it("busca el disparador del chat cuando el control ya no está", async () => {
    const opener = window.document.createElement("button")
    opener.setAttribute("data-agent-chat-opener", "")
    window.document.body.appendChild(opener)
    lastActiveElementRef.current = null
    lastActiveWasTriggerRef.current = true

    await dom.render(createElement(FocusRestoreProbe, { isOpen: true }))
    await dom.render(createElement(FocusRestoreProbe, { isOpen: false }))
    await dom.waitForScreen(() => {
      assert.equal(window.document.activeElement, opener)
    })

    opener.remove()
  })

  it("devuelve el foco al control que abrió el chat", async () => {
    const opener = window.document.createElement("button")
    window.document.body.appendChild(opener)
    lastActiveElementRef.current = opener
    lastActiveWasTriggerRef.current = true

    await dom.render(createElement(FocusRestoreProbe, { isOpen: true }))
    await dom.render(createElement(FocusRestoreProbe, { isOpen: false }))
    await dom.waitForScreen(() => {
      assert.equal(window.document.activeElement, opener)
    })

    assert.equal(lastActiveElementRef.current, null)
    assert.equal(lastActiveWasTriggerRef.current, false)
    opener.remove()
  })
})
