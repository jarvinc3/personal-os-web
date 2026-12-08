import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AgentChatLauncherProvider } from "@/src/shared/components/agent-chat/agent-chat-launcher"
import {
  TabBarVisibilityProvider,
  useRegisterTabBarVisible,
} from "@/src/shared/context/tab-bar-context"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { AgentChatOverlaySkeleton } from "./agent-chat-overlay-skeleton.tsx"

let dom: Awaited<ReturnType<typeof installTestDom>> | null = null

before(async () => {
  dom = await installTestDom()
})

after(async () => {
  await dom?.cleanup()
})

function renderSkeleton() {
  return renderToStaticMarkup(
    createElement(
      TabBarVisibilityProvider,
      null,
      createElement(
        AgentChatLauncherProvider,
        null,
        createElement(AgentChatOverlaySkeleton)
      )
    )
  )
}

function setViewportWidth(width: number): void {
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    value: width,
  })
}

/** El tab bar móvil reserva su alto para que el esqueleto no lo tape. */
function SkeletonWithTabBar() {
  useRegisterTabBarVisible(true)

  return createElement(AgentChatOverlaySkeleton)
}

function skeletonPanel(): HTMLElement | null {
  return (
    dom?.container.querySelector<HTMLElement>(
      '[data-slot="agent-chat-skeleton"]'
    ) ?? null
  )
}

describe("AgentChatOverlaySkeleton", () => {
  it("pinta la hoja como diálogo con su estado de carga", () => {
    const html = renderSkeleton()

    assert.match(html, /role="dialog"/)
    assert.match(html, /aria-modal="true"/)
    assert.match(html, /aria-busy="true"/)
    assert.match(html, /aria-label="Chat con el agente"/)
    assert.match(html, /role="status"/)
    assert.match(html, /Cargando el chat\./)
  })

  it("ocupa la misma estructura que el overlay con bloques de esqueleto", () => {
    const html = renderSkeleton()
    const skeletonCount = html.match(/data-slot="skeleton"/g)?.length ?? 0

    assert.ok(skeletonCount >= 5)
    assert.match(html, /data-slot="agent-chat-skeleton"/)
    assert.doesNotMatch(html, /Pregunta sobre lo que estás viendo/)
  })

  it("sube el panel por encima del tab bar cuando no hay alto medido", async () => {
    setViewportWidth(390)

    await dom?.render(
      createElement(
        TabBarVisibilityProvider,
        null,
        createElement(
          AgentChatLauncherProvider,
          null,
          createElement(SkeletonWithTabBar)
        )
      )
    )

    await dom?.waitForScreen(() => {
      assert.match(skeletonPanel()?.getAttribute("style") ?? "", /bottom: 76px/)
    })
  })
})
