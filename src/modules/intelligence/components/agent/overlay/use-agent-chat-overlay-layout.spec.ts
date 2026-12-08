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

/** Deja el layout resuelto en el panel: la prueba lo lee, no lo recuerda. */
function LayoutProbe({ dock }: { dock: boolean }) {
  const { isMobile, composerInDock, dockOffset } = useAgentChatOverlayLayout()

  return createElement(
    "div",
    {
      "data-slot": "layout",
      "data-mobile": String(isMobile),
      "data-composer-in-dock": String(composerInDock),
      "data-dock-offset": String(dockOffset),
    },
    dock ? createElement(MobileDock, { slot: window.document.body }) : null
  )
}

function layoutPanel(): HTMLElement | null {
  return dom.container.querySelector<HTMLElement>('[data-slot="layout"]')
}

async function renderLayout(dock: boolean): Promise<void> {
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
}

describe("useAgentChatOverlayLayout", () => {
  it("reserva el alto del dock cuando el tab bar presta su hueco", async () => {
    setViewportWidth(390)

    await renderLayout(true)
    await dom.waitForScreen(() => {
      assert.equal(layoutPanel()?.dataset.composerInDock, "true")
    })

    assert.equal(layoutPanel()?.dataset.mobile, "true")
    assert.equal(layoutPanel()?.dataset.dockOffset, "76")
  })

  it("no reserva dock si el tab bar no está o no tiene hueco", async () => {
    setViewportWidth(390)

    await renderLayout(false)
    assert.equal(layoutPanel()?.dataset.composerInDock, "false")
    assert.equal(layoutPanel()?.dataset.dockOffset, "0")

    setViewportWidth(1280)
    await renderLayout(true)
    assert.equal(layoutPanel()?.dataset.composerInDock, "false")
    assert.equal(layoutPanel()?.dataset.dockOffset, "0")
  })
})
