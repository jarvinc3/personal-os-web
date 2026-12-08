import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement, useEffect } from "react"

import { useAgentChatOverlayLayout } from "@/src/modules/intelligence/components/agent/overlay/use-agent-chat-overlay-layout"
import {
  AgentChatLauncherProvider,
  useAgentChatLauncher,
} from "@/src/shared/components/agent-chat/agent-chat-launcher"
import {
  TabBarVisibilityProvider,
  useRegisterTabBarVisible,
} from "@/src/shared/context/tab-bar-context"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type Layout = ReturnType<typeof useAgentChatOverlayLayout>

const layoutsSeen: Layout[] = []

let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
})

after(async () => {
  await dom?.cleanup()
})

function setViewportWidth(width: number): void {
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    value: width,
  })
}

/** El tab bar pinta su dock y avisa de que la vista lo tiene visible. */
function MobileDock({ slot }: { slot: HTMLElement }) {
  useRegisterTabBarVisible(true)
  const { registerComposerSlot } = useAgentChatLauncher()

  useEffect(() => {
    registerComposerSlot(slot)

    return () => registerComposerSlot(null)
  }, [registerComposerSlot, slot])

  return null
}

function LayoutProbe({ dock }: { dock: boolean }) {
  layoutsSeen.push(useAgentChatOverlayLayout())

  return dock ? createElement(MobileDock, { slot: window.document.body }) : null
}

async function renderLayout(dock: boolean): Promise<Layout | null> {
  layoutsSeen.length = 0

  await dom.render(
    createElement(
      TabBarVisibilityProvider,
      null,
      createElement(
        AgentChatLauncherProvider,
        null,
        createElement(LayoutProbe, { dock })
      )
    )
  )

  return layoutsSeen.at(-1) ?? null
}

describe("useAgentChatOverlayLayout", () => {
  it("reserva el alto del dock cuando el tab bar presta su hueco", async () => {
    setViewportWidth(390)

    const resolved = await renderLayout(true)

    assert.equal(resolved?.isMobile, true)
    assert.equal(resolved?.composerInDock, true)
    assert.equal(resolved?.dockOffset, 76)
  })

  it("no reserva dock si el tab bar no está o no tiene hueco", async () => {
    setViewportWidth(390)

    const withoutSlot = await renderLayout(false)
    assert.equal(withoutSlot?.composerInDock, false)
    assert.equal(withoutSlot?.dockOffset, 0)

    setViewportWidth(1280)
    const desktop = await renderLayout(true)
    assert.equal(desktop?.composerInDock, false)
    assert.equal(desktop?.dockOffset, 0)
  })
})
